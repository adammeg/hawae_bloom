import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { MISSIONS } from "../../shared/catalog";
import {
  createStaff,
  createTestApp,
  grantPersonalisation,
  publishAllContents,
  register,
  type TestApp,
} from "./helpers";

const STAGE_CATEGORIES = new Set(["pregnancy", "postpartum", "perimenopause", "menopause"]);
const categoryOf = (slug: string) => MISSIONS.find((mission) => mission.slug === slug)!.category;

type MissionView = {
  id: string;
  state: string;
  offeredOn?: string;
  mission: { slug: string; category: string; completion: { type: string; questions?: { id: string }[] } };
};

let t: TestApp;

beforeAll(async () => {
  t = await createTestApp();
  await publishAllContents(t.db);
});
afterAll(async () => t.close());

async function today(headers: Record<string, string>) {
  const response = await t.app.inject({ method: "GET", url: "/v1/missions/today", headers });
  expect(response.statusCode).toBe(200);
  return response.json() as { mission: MissionView | null; reason?: string };
}

function proofFor(view: MissionView) {
  const completion = view.mission.completion;
  const original = MISSIONS.find((mission) => mission.slug === view.mission.slug)!.completion;
  if (completion.type === "read") return { type: "read", secondsSpent: 120 };
  if (completion.type === "self_report") return { type: "self_report", confirmed: true };
  const answers = Object.fromEntries(
    (original as { questions: { id: string; correctIndex: number }[] }).questions.map((question) => [
      question.id,
      question.correctIndex,
    ]),
  );
  return { type: "quiz", answers };
}

describe("1–2. accounts and gardens", () => {
  it("creates exactly one garden for a new account, with a starter garden and a welcome seed", async () => {
    const user = await register(t);
    const gardens = await t.db.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM gardens WHERE user_id = $1",
      [user.user.id],
    );
    expect(gardens[0]!.count).toBe(1);
    const snapshot = (await t.app.inject({ method: "GET", url: "/v1/garden", headers: user.headers })).json();
    expect(snapshot.garden.items.length).toBeGreaterThanOrEqual(4);
    expect(snapshot.garden.unlockedZones).toEqual(["meadow"]);
    expect(snapshot.inventory.seed_life_pouch).toBe(1);
    // Repeated access never creates a second garden.
    await t.app.inject({ method: "GET", url: "/v1/garden", headers: user.headers });
    const again = await t.db.query<{ count: number }>("SELECT count(*)::int AS count FROM gardens WHERE user_id = $1", [
      user.user.id,
    ]);
    expect(again[0]!.count).toBe(1);
  });

  it("gives an existing account a garden on first access without losing its data", async () => {
    const user = await register(t);
    await grantPersonalisation(t, user.headers, ["menopause"], { preferredCategories: ["lifestyle"] });
    // Simulate an account created before the garden existed.
    await t.db.query("DELETE FROM gardens WHERE user_id = $1", [user.user.id]);
    const response = await t.app.inject({ method: "GET", url: "/v1/garden", headers: user.headers });
    expect(response.statusCode).toBe(200);
    const profile = (await t.app.inject({ method: "GET", url: "/v1/profile", headers: user.headers })).json();
    expect(profile.life_stages).toEqual(["menopause"]);
    expect(profile.preferred_categories).toEqual(["lifestyle"]);
  });

  it("refuses a second account with the same e-mail", async () => {
    const user = await register(t);
    const response = await t.app.inject({
      method: "POST",
      url: "/v1/auth/register",
      payload: {
        email: user.email.toUpperCase(),
        password: "autre-mot-de-passe",
        firstName: "X",
        privacyPolicyVersion: "1",
      },
    });
    expect(response.statusCode).toBe(409);
  });
});

describe("3–4. profile", () => {
  it("rewards each profile section once, with the same common tier for sensitive sections", async () => {
    const user = await register(t);
    const first = (
      await t.app.inject({
        method: "POST",
        url: "/v1/profile/sections/health_optional/complete",
        headers: user.headers,
      })
    ).json();
    expect(first.reward.outcome.rarity).toBe("common");
    expect(first.reward.alreadyGranted).toBe(false);
    const second = (
      await t.app.inject({
        method: "POST",
        url: "/v1/profile/sections/health_optional/complete",
        headers: user.headers,
      })
    ).json();
    expect(second.reward.alreadyGranted).toBe(true);
    const preferences = (
      await t.app.inject({ method: "POST", url: "/v1/profile/sections/preferences/complete", headers: user.headers })
    ).json();
    expect(preferences.reward.outcome.rarity).toBe("common");
  });

  it("keeps every sensitive field optional", async () => {
    const user = await register(t);
    expect(
      (await t.app.inject({ method: "PUT", url: "/v1/profile", headers: user.headers, payload: {} })).statusCode,
    ).toBe(200);
    expect((await today(user.headers)).mission).not.toBeNull();
  });

  it("does not store life stages without the personalisation consent, and deletes them when it is withdrawn", async () => {
    const user = await register(t);
    const stored = (
      await t.app.inject({
        method: "PUT",
        url: "/v1/profile",
        headers: user.headers,
        payload: { lifeStages: ["pregnancy"] },
      })
    ).json();
    expect(stored.lifeStagesStored).toBe(false);
    await grantPersonalisation(t, user.headers, ["pregnancy"]);
    await t.app.inject({
      method: "POST",
      url: "/v1/me/consents",
      headers: user.headers,
      payload: { kind: "personalisation", version: "1", granted: false },
    });
    const profile = (await t.app.inject({ method: "GET", url: "/v1/profile", headers: user.headers })).json();
    expect(profile.life_stages).toEqual([]);
  });
});

describe("5–8. missions", () => {
  it("never offers a life-stage mission the user does not follow", async () => {
    for (let index = 0; index < 12; index += 1) {
      const user = await register(t);
      await grantPersonalisation(t, user.headers, ["reproductive"]);
      const view = (await today(user.headers)).mission!;
      expect(STAGE_CATEGORIES.has(categoryOf(view.mission.slug))).toBe(false);
    }
  });

  it("offers pregnancy, postpartum and menopause missions to the users who follow them", async () => {
    const seen = new Map<string, Set<string>>();
    for (const stage of ["pregnancy", "postpartum", "perimenopause", "menopause"]) {
      seen.set(stage, new Set());
      for (let index = 0; index < 8; index += 1) {
        const user = await register(t);
        await grantPersonalisation(t, user.headers, [stage], { preferredCategories: [stage] });
        seen.get(stage)!.add(categoryOf((await today(user.headers)).mission!.mission.slug));
      }
      expect([...seen.get(stage)!].some((category) => category === stage || category === "menopause")).toBe(true);
    }
  });

  it("never offers unpublished missions", async () => {
    await t.db.query("UPDATE missions SET status = 'archived' WHERE category <> 'lifestyle'");
    try {
      for (let index = 0; index < 6; index += 1) {
        const user = await register(t);
        expect(categoryOf((await today(user.headers)).mission!.mission.slug)).toBe("lifestyle");
      }
    } finally {
      await t.db.query("UPDATE missions SET status = 'published'");
    }
  });

  it("offers nothing while the medical content is not published", async () => {
    const fresh = await createTestApp();
    try {
      const user = await register(fresh);
      const response = (
        await fresh.app.inject({ method: "GET", url: "/v1/missions/today", headers: user.headers })
      ).json();
      expect(response.mission).toBeNull();
      expect(response.reason).toBe("no_eligible_mission");
    } finally {
      await fresh.close();
    }
  });

  it("keeps the retired first-catalogue objects a garden owns: shown, placeable, never given again", async () => {
    const user = await register(t);
    const retired = await t.db.query<{ active: boolean }>("SELECT active FROM garden_objects WHERE slug = 'lavender'");
    expect(retired[0]!.active).toBe(false);
    // An account from before the change still owns a lavender from the first catalogue.
    await t.db.query("INSERT INTO inventory (user_id, object_slug, quantity) VALUES ($1, 'lavender', 1)", [
      user.user.id,
    ]);
    const snapshot = (await t.app.inject({ method: "GET", url: "/v1/garden", headers: user.headers })).json();
    expect(snapshot.inventory.lavender).toBe(1);
    expect(snapshot.collections.map((entry: { slug: string }) => entry.slug).sort()).toEqual([
      "bloom",
      "moonlight",
      "mother",
      "renewal",
      "spring",
      "wisdom",
    ]);
    const free = [3, 4, 5, 6, 7, 8]
      .flatMap((x) => [3, 4, 5, 6, 7, 8].map((z) => ({ x, z })))
      .find(
        (cell) =>
          !snapshot.garden.items.some((item: { x: number; z: number }) => item.x === cell.x && item.z === cell.z),
      )!;
    const placed = await t.app.inject({
      method: "POST",
      url: "/v1/garden/operations",
      headers: user.headers,
      payload: {
        baseVersion: snapshot.garden.version,
        operations: [{ type: "place", itemId: "old-lavender", objectSlug: "lavender", ...free, rotation: 0 }],
      },
    });
    expect(placed.statusCode).toBe(200);
    const rewards = await t.db.query<{ object_slug: string | null }>(
      `SELECT r.object_slug FROM reward_transactions r JOIN garden_objects o ON o.slug = r.object_slug WHERE NOT o.active`,
    );
    expect(rewards).toEqual([]);
  });

  it("dates missions in Tunis time: just after midnight there, it is already the next day", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      // 00:30 in Tunis on 20 December, still 19 December in UTC.
      vi.setSystemTime(new Date("2026-12-19T23:30:00Z"));
      const user = await register(t);
      const { mission } = await today(user.headers);
      expect(mission?.offeredOn).toBe("2026-12-20");
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps one daily mission, lets the user skip it without penalty and draw another", async () => {
    const user = await register(t);
    const first = (await today(user.headers)).mission!;
    expect((await today(user.headers)).mission!.id).toBe(first.id);
    const before = (await t.app.inject({ method: "GET", url: "/v1/garden", headers: user.headers })).json();
    const skipped = await t.app.inject({ method: "POST", url: `/v1/missions/${first.id}/skip`, headers: user.headers });
    expect(skipped.json().mission.state).toBe("SKIPPED");
    const after = (await t.app.inject({ method: "GET", url: "/v1/garden", headers: user.headers })).json();
    expect(after.inventory).toEqual(before.inventory);
    expect(after.garden.items).toEqual(before.garden.items);
    const next = (await today(user.headers)).mission!;
    expect(next.id).not.toBe(first.id);
    expect(next.mission.slug).not.toBe(first.mission.slug);
  });

  it("applies cooldowns: a completed mission does not come back immediately", async () => {
    const user = await register(t);
    const seen: string[] = [];
    for (let index = 0; index < 5; index += 1) {
      const view =
        index === 0
          ? (await today(user.headers)).mission!
          : (await t.app.inject({ method: "POST", url: "/v1/missions/extra", headers: user.headers })).json().mission;
      if (!view) break;
      expect(seen).not.toContain(view.mission.slug);
      seen.push(view.mission.slug);
      await t.app.inject({
        method: "POST",
        url: `/v1/missions/${view.id}/complete`,
        headers: user.headers,
        payload: { proof: proofFor(view) },
      });
    }
    expect(seen.length).toBeGreaterThanOrEqual(3);
  });
});

describe("9–10. rewards", () => {
  it("awards exactly one reward per completed mission, even when the request is repeated", async () => {
    const user = await register(t);
    const view = (await today(user.headers)).mission!;
    const payload = { proof: proofFor(view) };
    const responses = await Promise.all(
      [1, 2, 3].map(() =>
        t.app.inject({ method: "POST", url: `/v1/missions/${view.id}/complete`, headers: user.headers, payload }),
      ),
    );
    const ok = responses.filter((response) => response.statusCode === 200).map((response) => response.json());
    expect(ok.length).toBeGreaterThanOrEqual(1);
    const repeat = (
      await t.app.inject({ method: "POST", url: `/v1/missions/${view.id}/complete`, headers: user.headers, payload })
    ).json();
    expect(repeat.reward.alreadyGranted).toBe(true);
    const ledger = await t.db.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM reward_transactions WHERE user_id = $1 AND source = 'mission'",
      [user.user.id],
    );
    expect(ledger[0]!.count).toBe(1);
  });

  it("validates completion on the server (a client flag is not enough)", async () => {
    const user = await register(t);
    const view = (await today(user.headers)).mission!;
    const wrong =
      view.mission.completion.type === "read"
        ? { type: "read", secondsSpent: 1 }
        : view.mission.completion.type === "self_report"
          ? { type: "self_report", confirmed: false }
          : { type: "quiz", answers: {} };
    const response = await t.app.inject({
      method: "POST",
      url: `/v1/missions/${view.id}/complete`,
      headers: user.headers,
      payload: { proof: wrong },
    });
    expect(response.statusCode).toBe(422);
    const ledger = await t.db.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM reward_transactions WHERE user_id = $1 AND source = 'mission'",
      [user.user.id],
    );
    expect(ledger[0]!.count).toBe(0);
  });

  it("never sends quiz answers to the client", async () => {
    const user = await register(t);
    const response = await t.app.inject({ method: "GET", url: "/v1/missions", headers: user.headers });
    expect(response.body).not.toContain("correctIndex");
  });
});

describe("11–12. garden persistence and synchronisation", () => {
  it("keeps garden changes after a server restart", async () => {
    const dir = await mkdtemp(join(tmpdir(), "hawae-pglite-"));
    let first: TestApp | undefined;
    let second: TestApp | undefined;
    try {
      first = await createTestApp({ dataDir: dir });
      const user = await register(first);
      const snapshot = (await first.app.inject({ method: "GET", url: "/v1/garden", headers: user.headers })).json();
      const free = [4, 5, 6, 7]
        .flatMap((x) => [4, 5, 6, 7].map((z) => ({ x, z })))
        .find(
          (cell) =>
            !snapshot.garden.items.some((item: { x: number; z: number }) => item.x === cell.x && item.z === cell.z),
        )!;
      const placed = await first.app.inject({
        method: "POST",
        url: "/v1/garden/operations",
        headers: user.headers,
        payload: {
          baseVersion: snapshot.garden.version,
          operations: [{ type: "place", itemId: "my-pouch", objectSlug: "seed_life_pouch", ...free, rotation: 0 }],
        },
      });
      expect(placed.statusCode).toBe(200);
      await first.close();
      first = undefined;
      second = await createTestApp({ dataDir: dir });
      const login = (
        await second.app.inject({
          method: "POST",
          url: "/v1/auth/login",
          payload: { email: user.email, password: "motdepasse-test" },
        })
      ).json();
      const after = (
        await second.app.inject({
          method: "GET",
          url: "/v1/garden",
          headers: { authorization: `Bearer ${login.accessToken}` },
        })
      ).json();
      expect(after.garden.items.find((item: { id: string }) => item.id === "my-pouch")).toMatchObject({
        objectSlug: "seed_life_pouch",
        ...free,
      });
    } finally {
      await first?.close();
      await second?.close();
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("detects a stale version after reconnecting and accepts the rebased change", async () => {
    const user = await register(t);
    const snapshot = (await t.app.inject({ method: "GET", url: "/v1/garden", headers: user.headers })).json();
    const item = snapshot.garden.items[0];
    const move = (version: number, x: number) =>
      t.app.inject({
        method: "POST",
        url: "/v1/garden/operations",
        headers: user.headers,
        payload: { baseVersion: version, operations: [{ type: "move", itemId: item.id, x, z: 8, rotation: 90 }] },
      });
    expect((await move(snapshot.garden.version, 8)).statusCode).toBe(200);
    const stale = await move(snapshot.garden.version, 3);
    expect(stale.statusCode).toBe(409);
    expect(stale.json().details.currentVersion).toBe(snapshot.garden.version + 1);
    expect((await move(snapshot.garden.version + 1, 3)).statusCode).toBe(200);
  });

  it("refuses invalid placements", async () => {
    const user = await register(t);
    const snapshot = (await t.app.inject({ method: "GET", url: "/v1/garden", headers: user.headers })).json();
    const response = await t.app.inject({
      method: "POST",
      url: "/v1/garden/operations",
      headers: user.headers,
      payload: {
        baseVersion: snapshot.garden.version,
        operations: [{ type: "place", itemId: "x", objectSlug: "seed_life_pouch", x: 0, z: 0, rotation: 0 }],
      },
    });
    expect(response.statusCode).toBe(422);
  });
});

describe("13–14. privacy and isolation", () => {
  it("rejects any health value smuggled into a completion proof, and has no column for mood", async () => {
    const user = await register(t);
    const view = (await today(user.headers)).mission!;
    const response = await t.app.inject({
      method: "POST",
      url: `/v1/missions/${view.id}/complete`,
      headers: user.headers,
      payload: { proof: { ...proofFor(view), mood: "triste" } },
    });
    expect(response.statusCode).toBe(400);
    const columns = await t.db.query<{ column_name: string }>(
      "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public'",
    );
    const healthColumn = /mood|symptom|glucose|weight_kg|systolic|period|due_date|pregnan|diagnos|journal/;
    expect(columns.map((column) => column.column_name).filter((name) => healthColumn.test(name))).toEqual([]);
  });

  it("does not let a user read or change another user's missions or garden", async () => {
    const alice = await register(t);
    const bob = await register(t);
    const aliceMission = (await today(alice.headers)).mission!;
    expect(
      (await t.app.inject({ method: "POST", url: `/v1/missions/${aliceMission.id}/skip`, headers: bob.headers }))
        .statusCode,
    ).toBe(404);
    expect(
      (
        await t.app.inject({
          method: "POST",
          url: `/v1/missions/${aliceMission.id}/complete`,
          headers: bob.headers,
          payload: { proof: proofFor(aliceMission) },
        })
      ).statusCode,
    ).toBe(404);
    const aliceGarden = (await t.app.inject({ method: "GET", url: "/v1/garden", headers: alice.headers })).json();
    const bobGarden = (await t.app.inject({ method: "GET", url: "/v1/garden", headers: bob.headers })).json();
    const response = await t.app.inject({
      method: "POST",
      url: "/v1/garden/operations",
      headers: bob.headers,
      payload: {
        baseVersion: bobGarden.garden.version,
        operations: [{ type: "store", itemId: aliceGarden.garden.items[0].id }],
      },
    });
    // Item ids are scoped to Bob's own garden: either not found, or only Bob's identically named starter item is touched.
    const aliceAfter = (await t.app.inject({ method: "GET", url: "/v1/garden", headers: alice.headers })).json();
    expect(aliceAfter.garden).toEqual(aliceGarden.garden);
    expect([200, 422]).toContain(response.statusCode);
  });

  it("requires authentication everywhere except sign-in", async () => {
    for (const url of ["/v1/me", "/v1/garden", "/v1/missions/today", "/v1/profile", "/v1/academy", "/v1/admin/stats"]) {
      expect((await t.app.inject({ method: "GET", url })).statusCode).toBe(401);
    }
  });

  it("exports and deletes the account with all its gamification data", async () => {
    const user = await register(t);
    await today(user.headers);
    const exported = (await t.app.inject({ method: "GET", url: "/v1/me/export", headers: user.headers })).json();
    expect(exported.garden.garden.items.length).toBeGreaterThan(0);
    expect(
      (await t.app.inject({ method: "DELETE", url: "/v1/me", headers: user.headers, payload: { password: "mauvais" } }))
        .statusCode,
    ).toBe(401);
    expect(
      (
        await t.app.inject({
          method: "DELETE",
          url: "/v1/me",
          headers: user.headers,
          payload: { password: "motdepasse-test" },
        })
      ).statusCode,
    ).toBe(200);
    for (const table of ["gardens", "user_missions", "reward_transactions", "profiles", "consents", "inventory"]) {
      const rows = await t.db.query<{ count: number }>(
        `SELECT count(*)::int AS count FROM ${table} WHERE user_id = $1`,
        [user.user.id],
      );
      expect(rows[0]!.count).toBe(0);
    }
  });
});

describe("sessions", () => {
  it("rotates refresh tokens and revokes every session when an old token is reused", async () => {
    const user = await register(t);
    const refreshed = await t.app.inject({
      method: "POST",
      url: "/v1/auth/refresh",
      payload: { refreshToken: user.refreshToken },
    });
    expect(refreshed.statusCode).toBe(200);
    // The new token is used: the phone did receive it.
    const next = await t.app.inject({
      method: "POST",
      url: "/v1/auth/refresh",
      payload: { refreshToken: refreshed.json().refreshToken },
    });
    expect(next.statusCode).toBe(200);
    const reuse = await t.app.inject({
      method: "POST",
      url: "/v1/auth/refresh",
      payload: { refreshToken: user.refreshToken },
    });
    expect(reuse.statusCode).toBe(401);
    const newer = await t.app.inject({
      method: "POST",
      url: "/v1/auth/refresh",
      payload: { refreshToken: next.json().refreshToken },
    });
    expect(newer.statusCode).toBe(401);
  });

  it("gives the same answer for an unknown e-mail and a wrong password", async () => {
    const user = await register(t);
    const wrong = await t.app.inject({
      method: "POST",
      url: "/v1/auth/login",
      payload: { email: user.email, password: "pas-le-bon" },
    });
    const unknown = await t.app.inject({
      method: "POST",
      url: "/v1/auth/login",
      payload: { email: "inconnue@test.local", password: "pas-le-bon" },
    });
    expect(wrong.statusCode).toBe(401);
    expect(unknown.json()).toEqual(wrong.json());
  });
});

describe("administration and medical review", () => {
  it("separates game administration from medical validation", async () => {
    const fresh = await createTestApp();
    try {
      const patient = await register(fresh);
      const admin = await createStaff(fresh, "game_admin");
      const doctor = await createStaff(fresh, "medical_reviewer");
      expect(
        (await fresh.app.inject({ method: "GET", url: "/v1/admin/missions", headers: patient.headers })).statusCode,
      ).toBe(403);
      // The game admin cannot approve or publish medical content.
      expect(
        (
          await fresh.app.inject({
            method: "POST",
            url: "/v1/admin/contents/hydration/1/approve",
            headers: admin.headers,
            payload: { reviewerName: "Admin", reviewDueAt: "2027-06-01" },
          })
        ).statusCode,
      ).toBe(403);
      // Publishing requires an approval first.
      expect(
        (
          await fresh.app.inject({
            method: "POST",
            url: "/v1/admin/contents/hydration/1/publish",
            headers: doctor.headers,
          })
        ).statusCode,
      ).toBe(409);
      expect(
        (
          await fresh.app.inject({
            method: "POST",
            url: "/v1/admin/contents/hydration/1/approve",
            headers: doctor.headers,
            payload: { reviewerName: "Dr Amira Test", reviewDueAt: "2027-06-01" },
          })
        ).statusCode,
      ).toBe(200);
      expect(
        (
          await fresh.app.inject({
            method: "POST",
            url: "/v1/admin/contents/hydration/1/publish",
            headers: doctor.headers,
          })
        ).statusCode,
      ).toBe(200);
      // Only the published content is offered.
      const mission = (
        await fresh.app.inject({ method: "GET", url: "/v1/missions/today", headers: patient.headers })
      ).json().mission;
      expect(mission.mission.slug).toBe("hydration");
      const audit = await fresh.db.query<{ action: string }>(
        "SELECT action FROM audit_log WHERE action LIKE 'medical.%' ORDER BY id",
      );
      expect(audit.map((row) => row.action)).toEqual(["medical.content.approved", "medical.content.published"]);
    } finally {
      await fresh.close();
    }
  });

  it("validates the rarity configuration", async () => {
    const admin = await createStaff(t, "game_admin");
    expect(
      (
        await t.app.inject({
          method: "PUT",
          url: "/v1/admin/reward-config",
          headers: admin.headers,
          payload: { rarityWeights: { common: 0, rare: 0, epic: 0, legendary: 0 } },
        })
      ).statusCode,
    ).toBe(422);
    expect(
      (
        await t.app.inject({
          method: "PUT",
          url: "/v1/admin/reward-config",
          headers: admin.headers,
          payload: { rarityWeights: { common: 60, rare: 25, epic: 12, legendary: 3 } },
        })
      ).statusCode,
    ).toBe(200);
  });

  it("shows only aggregated statistics", async () => {
    const analyst = await createStaff(t, "analyst");
    const response = await t.app.inject({ method: "GET", url: "/v1/admin/stats", headers: analyst.headers });
    expect(response.statusCode).toBe(200);
    expect(response.body).not.toMatch(/user_id|@test\.local|user_hash/);
  });
});
