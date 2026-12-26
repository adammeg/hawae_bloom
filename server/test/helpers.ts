import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { createRng } from "../../shared/random";
import { buildApp } from "../src/app";
import { hashPassword, issueTokens, type Role } from "../src/auth";
import { seedCatalog } from "../src/catalog";
import { loadConfig, type ServerConfig } from "../src/config";
import type { Mailer } from "../src/newsletter";
import { migrate, openPglite, openPostgres, type Db } from "../src/db";

export const PRIVACY_VERSION = "2026-12-19";

export type TestApp = { app: FastifyInstance; db: Db; config: ServerConfig; close: () => Promise<void> };

/**
 * With TEST_DATABASE_URL (CI), each test application gets its own database on a
 * real PostgreSQL server, through the production driver.
 */
async function openTestDatabase(): Promise<Db> {
  const server = process.env.TEST_DATABASE_URL;
  if (!server) return openPglite();
  const name = `test_${randomUUID().replaceAll("-", "")}`;
  const admin = await openPostgres(server);
  await admin.exec(`CREATE DATABASE ${name}`);
  await admin.close();
  const url = new URL(server);
  url.pathname = `/${name}`;
  return openPostgres(url.href);
}

/** An isolated database per test application, deterministic random draws. */
export async function createTestApp(
  options: { dataDir?: string; seed?: number; allowUnreviewed?: boolean; mailer?: Mailer } = {},
): Promise<TestApp> {
  const rng = createRng(options.seed ?? 20261219);
  const base = loadConfig({
    NODE_ENV: "test",
    JWT_SECRET: "test-secret-test-secret-test-secret-123",
    ALLOW_UNREVIEWED_CONTENT: options.allowUnreviewed ? "true" : "false",
  });
  const config: ServerConfig = {
    ...base,
    authRateLimitPerMinute: 10_000,
    refreshRateLimitPerMinute: 10_000,
    randomSeed: () => Math.floor(rng() * 2 ** 31),
  };
  const db = options.dataDir ? await openPglite(options.dataDir) : await openTestDatabase();
  await migrate(db);
  await seedCatalog(db);
  const app = await buildApp({ db, config, mailer: options.mailer });
  return {
    app,
    db,
    config,
    close: async () => {
      await app.close();
      await db.close();
    },
  };
}

/** Publishes every catalogue content as a medical reviewer would (test fixture). */
export async function publishAllContents(db: Db): Promise<void> {
  await db.query(
    "UPDATE education_contents SET status = 'published', reviewer = 'Dr Relectrice (test)', validated_at = current_date, review_due_at = current_date + 365",
  );
}

export async function register(t: TestApp, email = `${randomUUID()}@test.local`) {
  const response = await t.app.inject({
    method: "POST",
    url: "/v1/auth/register",
    payload: { email, password: "motdepasse-test", firstName: "Lina", privacyPolicyVersion: PRIVACY_VERSION },
  });
  if (response.statusCode !== 201) throw new Error(`register failed: ${response.body}`);
  const body = response.json() as { user: { id: string }; accessToken: string; refreshToken: string };
  return { ...body, email, headers: { authorization: `Bearer ${body.accessToken}` } };
}

/** A member of the team signed in with the second factor (the sign-in itself is tested in two-factor.test.ts). */
export async function createStaff(t: TestApp, role: Role) {
  const id = randomUUID();
  const email = `${role}-${id}@test.local`;
  await t.db.query("INSERT INTO users (id, email, password_hash, first_name, role) VALUES ($1, $2, $3, $4, $5)", [
    id,
    email,
    await hashPassword("motdepasse-staff"),
    "Staff",
    role,
  ]);
  await t.db.query("INSERT INTO two_factor (user_id, secret, enabled_at) VALUES ($1, 'unused', now())", [id]);
  const { accessToken } = await issueTokens(t.db, t.config, { id, role, twoFactor: true });
  return { id, email, headers: { authorization: `Bearer ${accessToken}` } };
}

export async function grantPersonalisation(
  t: TestApp,
  headers: Record<string, string>,
  lifeStages: string[],
  extra: Record<string, unknown> = {},
) {
  await t.app.inject({
    method: "POST",
    url: "/v1/me/consents",
    headers,
    payload: { kind: "personalisation", version: "1", granted: true },
  });
  const response = await t.app.inject({
    method: "PUT",
    url: "/v1/profile",
    headers,
    payload: { lifeStages, ...extra },
  });
  if (response.statusCode !== 200) throw new Error(`profile failed: ${response.body}`);
}
