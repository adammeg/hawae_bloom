import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { POSTGRES_OPTIONS } from "../src/db";
import { exportReviews, importReviews } from "../src/reviews";
import { createTestApp, publishAllContents, register, type TestApp } from "./helpers";

const PRODUCTION = {
  NODE_ENV: "production" as const,
  JWT_SECRET: "x".repeat(40),
  DATABASE_URL: "postgres://unused",
  ANALYTICS_SALT: "salt",
};

describe("production settings", () => {
  it("does not encode JSON parameters twice with the PostgreSQL driver", async () => {
    // Never connects: only the serializers the driver would use are checked.
    const sql = postgres("postgres://nobody@127.0.0.1:1/none", POSTGRES_OPTIONS);
    for (const oid of [114, 3802]) {
      expect(sql.options.serializers[oid]!('{"common":60}')).toBe('{"common":60}');
      expect(sql.options.serializers[oid]!([{ a: 1 }])).toBe('[{"a":1}]');
      expect(sql.options.parsers[oid]!('{"common":60}')).toEqual({ common: 60 });
    }
    await sql.end({ timeout: 0 });
  });

  it("refuses to start without its secrets", () => {
    expect(loadConfig(PRODUCTION).trustedProxyHops).toBe(1);
    expect(() => loadConfig({ ...PRODUCTION, ANALYTICS_SALT: "" })).toThrow("ANALYTICS_SALT");
    expect(() => loadConfig({ ...PRODUCTION, TRUSTED_PROXY_HOPS: "beaucoup" })).toThrow("TRUSTED_PROXY_HOPS");
  });
});

describe("sign-in protection and sessions", () => {
  let t: TestApp;
  beforeAll(async () => {
    t = await createTestApp();
  });
  afterAll(() => t.close());

  const login = (app: TestApp["app"], email: string, password: string, forwarded = "9.9.9.9") =>
    app.inject({
      method: "POST",
      url: "/v1/auth/login",
      payload: { email, password },
      headers: { "x-forwarded-for": forwarded },
    });
  const refresh = (refreshToken: string) =>
    t.app.inject({ method: "POST", url: "/v1/auth/refresh", payload: { refreshToken } });

  it("does not let a client dodge the IP limit with a forged header", async () => {
    const app = await buildApp({ db: t.db, config: { ...t.config, authRateLimitPerMinute: 3, trustedProxyHops: 1 } });
    const codes: number[] = [];
    for (let index = 0; index < 5; index += 1)
      codes.push((await login(app, `${index}@test.local`, "mauvais", `1.2.3.${index}, 9.9.9.9`)).statusCode);
    expect(codes).toEqual([401, 401, 401, 429, 429]);
    // Another patient, behind another address, is not affected.
    expect((await login(app, "autre@test.local", "mauvais", "8.8.8.8")).statusCode).toBe(401);
    await app.close();
  });

  it("limits the failures per account, whatever the address, and not the other accounts", async () => {
    const app = await buildApp({ db: t.db, config: { ...t.config, maxFailedLogins: 3, trustedProxyHops: 1 } });
    const user = await register(t);
    const other = await register(t);
    for (const email of [user.email, "inconnue@test.local"]) {
      const codes: number[] = [];
      for (let index = 0; index < 4; index += 1)
        codes.push((await login(app, email, "mauvais", `5.5.5.${index}`)).statusCode);
      expect(codes).toEqual([401, 401, 401, 429]);
    }
    expect((await login(app, user.email, "motdepasse-test")).statusCode).toBe(429);
    expect((await login(app, other.email, "motdepasse-test")).statusCode).toBe(200);
    await t.db.query("UPDATE audit_log SET created_at = created_at - interval '16 minutes'");
    expect((await login(app, user.email, "motdepasse-test")).statusCode).toBe(200);
    await app.close();
  });

  it("renews the session again when the answer was lost, and still detects a stolen token", async () => {
    const user = await register(t);
    const lost = (await refresh(user.refreshToken)).json() as { refreshToken: string };
    const retry = await refresh(user.refreshToken);
    expect(retry.statusCode).toBe(200);
    // The unused token given first is dead: using it means two devices share the session.
    expect((await refresh(lost.refreshToken)).statusCode).toBe(401);
    expect((await refresh(retry.json().refreshToken)).statusCode).toBe(401);
  });

  it("does not renew a rotated token after a sign-out or after a day", async () => {
    const user = await register(t);
    const next = (await refresh(user.refreshToken)).json() as { refreshToken: string };
    await t.app.inject({ method: "POST", url: "/v1/auth/logout", payload: { refreshToken: next.refreshToken } });
    expect((await refresh(user.refreshToken)).statusCode).toBe(401);

    const late = await register(t);
    await refresh(late.refreshToken);
    await t.db.query("UPDATE refresh_tokens SET revoked_at = revoked_at - interval '25 hours' WHERE user_id = $1", [
      late.user.id,
    ]);
    expect((await refresh(late.refreshToken)).statusCode).toBe(401);
  });

  it("lets the web version update and delete, not only read", async () => {
    const origin = "http://localhost:8081";
    const app = await buildApp({ db: t.db, config: { ...t.config, corsOrigins: [origin] } });
    const response = await app.inject({
      method: "OPTIONS",
      url: "/v1/me",
      headers: { origin, "access-control-request-method": "DELETE" },
    });
    expect(response.headers["access-control-allow-origin"]).toBe(origin);
    for (const method of ["PUT", "PATCH", "DELETE"])
      expect(response.headers["access-control-allow-methods"]).toContain(method);
    await app.close();
  });

  it("stops accepting the access token of a deleted account at once", async () => {
    const user = await register(t);
    await t.app.inject({
      method: "DELETE",
      url: "/v1/me",
      headers: user.headers,
      payload: { password: "motdepasse-test" },
    });
    expect((await t.app.inject({ url: "/v1/garden", headers: user.headers })).statusCode).toBe(401);
  });

  it("draws one daily mission for two simultaneous launches", async () => {
    await publishAllContents(t.db);
    const user = await register(t);
    await Promise.all([1, 2, 3].map(() => t.app.inject({ url: "/v1/missions/today", headers: user.headers })));
    const rows = await t.db.query("SELECT 1 FROM user_missions WHERE user_id = $1", [user.user.id]);
    expect(rows).toHaveLength(1);
  });

  it("reads the mission history with a constant number of queries", async () => {
    const user = await register(t);
    const slug = (await t.db.query<{ slug: string }>("SELECT slug FROM missions LIMIT 1"))[0]!.slug;
    for (let index = 1; index <= 20; index += 1)
      await t.db.query(
        "INSERT INTO user_missions (id, user_id, mission_slug, kind, state, offered_on, selection_seed) VALUES ($1, $2, $3, 'daily', 'COMPLETED', current_date - $4::int, 1)",
        [randomUUID(), user.user.id, slug, index],
      );
    let queries = 0;
    const counting = {
      ...t.db,
      query: ((sql: string, params?: unknown[]) => (queries++, t.db.query(sql, params))) as typeof t.db.query,
    };
    const app = await buildApp({ db: counting, config: t.config });
    const response = await app.inject({ url: "/v1/missions", headers: user.headers });
    expect(response.json().missions).toHaveLength(20);
    expect(queries).toBeLessThan(6);
    await app.close();
  });
});

describe("transfer of the medical reviews", () => {
  it("publishes the same text in the new database, and never a different one", async () => {
    const source = await createTestApp();
    const target = await createTestApp();
    try {
      await source.db.query(
        "UPDATE education_contents SET status = 'published', reviewer = 'Dr Test', validated_at = '2026-12-20', review_due_at = '2027-12-20' WHERE slug IN ('hydration', 'preconception') AND language = 'fr' AND status = 'in_review'",
      );
      await target.db.query(
        "UPDATE education_contents SET summary = summary || ' (modifié)' WHERE slug = 'preconception' AND language = 'fr'",
      );
      // Through JSON, as the file does.
      const file = JSON.parse(JSON.stringify(await exportReviews(source.db)));
      const report = await importReviews(target.db, file);
      expect(report.applied).toEqual(["hydration@fr@1"]);
      expect(report.different).toHaveLength(1);
      const [row] = await target.db.query(
        "SELECT status, reviewer, validated_at::text AS validated, review_due_at::text AS due FROM education_contents WHERE slug = 'hydration' AND language = 'fr'",
      );
      expect(row).toEqual({ status: "published", reviewer: "Dr Test", validated: "2026-12-20", due: "2027-12-20" });
      // Running it twice changes nothing.
      expect((await importReviews(target.db, file)).applied).toEqual([]);
    } finally {
      await source.close();
      await target.close();
    }
  });
});
