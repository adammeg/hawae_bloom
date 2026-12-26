import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { purgeExpiredSessions } from "../src/auth";
import type { MailMessage } from "../src/newsletter";
import { RESET_LANGUAGES, RESET_MAX_ATTEMPTS, RESET_MAX_REQUESTS, resetMail } from "../src/password-reset";
import { createStaff, createTestApp, register, type TestApp } from "./helpers";

const outbox: MailMessage[] = [];
let t: TestApp;
beforeAll(async () => {
  t = await createTestApp({ mailer: { send: async (message) => void outbox.push(message) } });
});
afterAll(() => t.close());
beforeEach(() => void (outbox.length = 0));

const post = (url: string, payload: object) => t.app.inject({ method: "POST", url, payload });
const forgot = (email: string, language = "fr") => post("/v1/auth/forgot-password", { email, language });
const reset = (email: string, code: string, password = "nouveau-secret") =>
  post("/v1/auth/reset-password", { email, code, password });
const login = (email: string, password: string) => post("/v1/auth/login", { email, password });
const settle = () => new Promise((resolve) => setTimeout(resolve, 150));
async function receiveCode(email: string) {
  outbox.length = 0;
  expect((await forgot(email)).statusCode).toBe(200);
  for (let index = 0; index < 100 && !outbox.length; index += 1) await new Promise((r) => setTimeout(r, 20));
  return /\b\d{8}\b/.exec(outbox[0]!.text)![0];
}
const wrong = (code: string) => (code === "00000000" ? "11111111" : "00000000");

it("replaces the password, signs in and closes the other sessions", async () => {
  const user = await register(t);
  const code = await receiveCode(user.email);
  expect(outbox[0]!.to).toBe(user.email);
  const answer = await reset(user.email, code);
  expect(answer.statusCode).toBe(200);
  expect(answer.json()).toMatchObject({ user: { id: user.user.id, firstName: "Lina" } });
  const me = await t.app.inject({
    method: "GET",
    url: "/v1/me",
    headers: { authorization: `Bearer ${answer.json().accessToken}` },
  });
  expect(me.statusCode).toBe(200);
  expect((await post("/v1/auth/refresh", { refreshToken: user.refreshToken })).statusCode).toBe(401);
  expect((await login(user.email, "motdepasse-test")).statusCode).toBe(401);
  expect((await login(user.email, "nouveau-secret")).statusCode).toBe(200);
  // A code works once.
  expect((await reset(user.email, code)).statusCode).toBe(422);
});

it("answers the same for an unknown address and sends nothing", async () => {
  const user = await register(t);
  const known = await forgot(user.email);
  await settle();
  outbox.length = 0;
  const unknown = await forgot("inconnue@test.local");
  await settle();
  expect(unknown.statusCode).toBe(known.statusCode);
  expect(unknown.json()).toEqual(known.json());
  expect(outbox).toHaveLength(0);
});

it("blocks the code after too many wrong attempts, even sent together", async () => {
  const user = await register(t);
  const code = await receiveCode(user.email);
  await Promise.all(Array.from({ length: RESET_MAX_ATTEMPTS }, () => reset(user.email, wrong(code))));
  expect((await reset(user.email, code)).statusCode).toBe(422);
  expect((await login(user.email, "motdepasse-test")).statusCode).toBe(200);
});

it("refuses an expired code, a replaced code and another patient's code", async () => {
  const [one, two] = [await register(t), await register(t)];
  const first = await receiveCode(one.email);
  expect((await reset(two.email, first)).statusCode).toBe(422);
  const second = await receiveCode(one.email);
  if (first !== second) expect((await reset(one.email, first)).statusCode).toBe(422);
  await t.db.query("UPDATE password_resets SET expires_at = now() - interval '1 second' WHERE user_id = $1", [
    one.user.id,
  ]);
  expect((await reset(one.email, second)).statusCode).toBe(422);
});

it("never sends a code to a team account", async () => {
  const staff = await createStaff(t, "admin");
  expect((await forgot(staff.email)).statusCode).toBe(200);
  await settle();
  expect(outbox).toHaveLength(0);
});

it("limits the requests per address", async () => {
  for (let index = 0; index < RESET_MAX_REQUESTS; index += 1)
    expect((await forgot("souvent@test.local")).statusCode).toBe(200);
  expect((await forgot("souvent@test.local")).statusCode).toBe(429);
});

it("reopens an account blocked by failed sign-ins", async () => {
  const user = await register(t);
  for (let index = 0; index < t.config.maxFailedLogins; index += 1) await login(user.email, "pas-le-bon");
  expect((await login(user.email, "motdepasse-test")).statusCode).toBe(429);
  expect((await reset(user.email, await receiveCode(user.email))).statusCode).toBe(200);
  expect((await login(user.email, "nouveau-secret")).statusCode).toBe(200);
});

it("never stores the code in clear", async () => {
  const user = await register(t);
  const code = await receiveCode(user.email);
  const rows = await t.db.query("SELECT * FROM password_resets WHERE user_id = $1", [user.user.id]);
  expect(rows).toHaveLength(1);
  expect(JSON.stringify(rows)).not.toContain(code);
});

it("says so when no e-mail service is configured", async () => {
  const bare = await createTestApp();
  const answer = await bare.app.inject({
    method: "POST",
    url: "/v1/auth/forgot-password",
    payload: { email: "a@test.local" },
  });
  expect(answer.statusCode).toBe(503);
  await bare.close();
});

it("writes the code in every language", () => {
  for (const language of RESET_LANGUAGES) {
    const mail = resetMail("a@test.local", "01234567", language);
    expect(mail.text).toContain("01234567");
    expect(mail.html).toContain("01234567");
  }
});

it("deletes expired codes at the daily purge, not the valid ones", async () => {
  const [old, recent] = [await register(t), await register(t)];
  await receiveCode(old.email);
  const code = await receiveCode(recent.email);
  await t.db.query("UPDATE password_resets SET expires_at = now() - interval '1 hour' WHERE user_id = $1", [
    old.user.id,
  ]);
  await purgeExpiredSessions(t.db);
  expect(await t.db.query("SELECT 1 FROM password_resets WHERE user_id = $1", [old.user.id])).toHaveLength(0);
  expect((await reset(recent.email, code)).statusCode).toBe(200);
});
