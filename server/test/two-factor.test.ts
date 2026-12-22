import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { hashPassword, type Role } from "../src/auth";
import { base32, codeAt, resetTwoFactor, stepAt } from "../src/two-factor";
import { createStaff, createTestApp, register, type TestApp } from "./helpers";

const PASSWORD = "motdepasse-staff";
let t: TestApp;
beforeAll(async () => {
  t = await createTestApp();
});
afterAll(() => t.close());

const call = (method: "GET" | "POST" | "PUT" | "DELETE", url: string, token: string, payload?: object) =>
  t.app.inject({ method, url, headers: { authorization: `Bearer ${token}` }, ...(payload ? { payload } : {}) });
const login = async (email: string) =>
  (await t.app.inject({ method: "POST", url: "/v1/auth/login", payload: { email, password: PASSWORD } })).json() as {
    accessToken: string;
    refreshToken: string;
  };
const overview = async (token: string) => (await call("GET", "/v1/admin/overview", token)).statusCode;
const fromBase32 = (key: string) => {
  const bits = [...key].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("");
  return Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2)));
};

async function member(role: Role = "admin") {
  const id = randomUUID();
  const email = `${id}@test.local`;
  await t.db.query("INSERT INTO users (id, email, password_hash, first_name, role) VALUES ($1, $2, $3, 'Test', $4)", [
    id,
    email,
    await hashPassword(PASSWORD),
    role,
  ]);
  return { id, email };
}

/** Signs in for the first time and activates the code. */
async function enrol(role: Role = "admin") {
  const user = await member(role);
  const { accessToken } = await login(user.email);
  const { key } = (await call("POST", "/v1/me/two-factor/setup", accessToken)).json();
  const secret = fromBase32(key);
  const verified = await call("POST", "/v1/me/two-factor/verify", accessToken, {
    code: codeAt(secret, stepAt(Date.now())),
  });
  const body = verified.json() as { accessToken: string; refreshToken: string; recoveryCodes: string[] };
  /** A later sign-in: the last code cannot be used again, the next one is accepted (clock tolerance). */
  const next = () => codeAt(secret, stepAt(Date.now()) + 1);
  return { ...user, secret, next, ...body };
}

describe("codes", () => {
  it("matches the reference values of RFC 6238", () => {
    const secret = Buffer.from("12345678901234567890");
    expect(codeAt(secret, stepAt(59_000))).toBe("287082");
    expect(codeAt(secret, stepAt(1_111_111_109_000))).toBe("081804");
    expect(codeAt(secret, stepAt(20_000_000_000_000))).toBe("353130");
    expect(base32(secret)).toBe("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
  });
});

describe("two-factor sign-in", () => {
  it("does not open the dashboard with the password alone, whatever the role", async () => {
    for (const role of ["admin", "medical_reviewer", "game_admin", "analyst"] as const) {
      const { email } = await member(role);
      const { accessToken } = await login(email);
      for (const url of ["overview", "contents", "missions", "team", "audit"])
        expect((await call("GET", `/v1/admin/${url}`, accessToken)).statusCode).toBe(403);
    }
    const patient = await register(t);
    expect((await call("POST", "/v1/me/two-factor/setup", patient.accessToken)).statusCode).toBe(403);
  });

  it("opens it with the code, keeps it through renewals, and stores no readable secret", async () => {
    const user = await enrol();
    expect(await overview(user.accessToken)).toBe(200);
    expect(user.recoveryCodes).toHaveLength(8);
    const renewed = (
      await t.app.inject({ method: "POST", url: "/v1/auth/refresh", payload: { refreshToken: user.refreshToken } })
    ).json();
    expect(await overview(renewed.accessToken)).toBe(200);
    const [stored] = await t.db.query<{ secret: string; recovery_hashes: string[]; hours: number }>(
      `SELECT secret, recovery_hashes, (SELECT max(extract(epoch FROM expires_at - now())) / 3600 FROM refresh_tokens r WHERE r.user_id = f.user_id AND two_factor)::float AS hours
       FROM two_factor f WHERE user_id = $1`,
      [user.id],
    );
    expect(Buffer.from(stored!.secret, "base64").includes(user.secret)).toBe(false);
    expect(stored!.recovery_hashes).not.toContain(user.recoveryCodes[0]);
    expect(stored!.hours).toBeLessThanOrEqual(1);
  });

  it("gives nothing to someone who only stole the password", async () => {
    const user = await enrol();
    const thief = (await login(user.email)).accessToken;
    expect(await overview(thief)).toBe(403);
    // Neither another phone, nor a new password, nor deleting the account.
    expect((await call("POST", "/v1/me/two-factor/setup", thief)).statusCode).toBe(409);
    expect(
      (await call("PUT", "/v1/me/password", thief, { current: PASSWORD, next: "autre-motdepasse" })).statusCode,
    ).toBe(403);
    expect((await call("DELETE", "/v1/me", thief, { password: PASSWORD })).statusCode).toBe(403);
    // The owner still signs in.
    const verified = await call("POST", "/v1/me/two-factor/verify", thief, { code: user.next() });
    expect(verified.statusCode).toBe(200);
    expect(verified.json().recoveryCodes).toBeUndefined();
  });

  it("accepts a code once, and a recovery code once", async () => {
    const user = await enrol();
    const verify = async (code: string) =>
      (await call("POST", "/v1/me/two-factor/verify", (await login(user.email)).accessToken, { code })).statusCode;
    const code = user.next();
    expect(await verify(code)).toBe(200);
    expect(await verify(code)).toBe(403);
    expect(await verify(user.recoveryCodes[0]!.toLowerCase())).toBe(200);
    expect(await verify(user.recoveryCodes[0]!)).toBe(403);
    expect(await verify(user.recoveryCodes[1]!)).toBe(200);
  });

  it("blocks guessing after 5 wrong codes, even with the right one, then 20 in a day", async () => {
    const user = await enrol();
    const { accessToken } = await login(user.email);
    const verify = async (code: string) =>
      (await call("POST", "/v1/me/two-factor/verify", accessToken, { code })).statusCode;
    const wrong = codeAt(user.secret, 1);
    const codes = [];
    for (let index = 0; index < 6; index += 1) codes.push(await verify(wrong));
    expect(codes).toEqual([403, 403, 403, 403, 403, 429]);
    expect(await verify(user.next())).toBe(429);
    const age = (minutes: number) =>
      t.db.query("UPDATE audit_log SET created_at = created_at - make_interval(mins => $2) WHERE actor_id = $1", [
        user.id,
        minutes,
      ]);
    for (let round = 0; round < 3; round += 1) {
      await age(16);
      for (let index = 0; index < 5; index += 1) expect(await verify(wrong)).toBe(403);
    }
    await age(16);
    expect(await verify(user.next())).toBe(429);
    await age(24 * 60);
    expect(await verify(user.next())).toBe(200);
  });

  it("closes the sessions when a lost phone is reset", async () => {
    const user = await enrol("medical_reviewer");
    const admin = await createStaff(t, "admin");
    const reset = (id: string) =>
      t.app.inject({ method: "POST", url: `/v1/admin/team/${id}/reset-two-factor`, headers: admin.headers });
    expect((await reset(admin.id)).statusCode).toBe(409);
    expect((await reset(user.id)).statusCode).toBe(200);
    expect(await overview(user.accessToken)).toBe(403);
    expect((await call("GET", "/v1/me/two-factor", (await login(user.email)).accessToken)).json()).toEqual({
      enabled: false,
    });
    await resetTwoFactor(t.db, user.id, null);
  });

  it("never lets a browser keep the answers", async () => {
    const admin = await createStaff(t, "admin");
    const response = await t.app.inject({ url: "/v1/admin/team", headers: admin.headers });
    expect(response.headers["cache-control"]).toBe("no-store");
  });
});
