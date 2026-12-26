import { createHash, randomBytes, randomUUID } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import { jwtVerify, SignJWT } from "jose";
import type { ServerConfig } from "./config";
import type { Queryable } from "./db";

/**
 * "admin" holds every permission, including the medical review: it is meant for
 * the clinician who owns the application. The other roles stay separate.
 */
export const STAFF_ROLES = ["admin", "medical_reviewer", "game_admin", "analyst"] as const;
export type Role = "patient" | (typeof STAFF_ROLES)[number];
/** `twoFactor`: this session was opened with the 6-digit code. The dashboard requires it. */
export type AuthUser = { id: string; role: Role; twoFactor?: boolean };

/** A dashboard session ends one hour after its last renewal, even if its token was copied. */
const STAFF_SESSION_HOURS = 1;

export const ROLES: Role[] = ["patient", ...STAFF_ROLES];

/** Argon2id with OWASP-recommended parameters. */
export function hashPassword(password: string): Promise<string> {
  return hash(password, { memoryCost: 19_456, timeCost: 2, parallelism: 1 });
}

export function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  return verify(passwordHash, password).catch(() => false);
}

/** A precomputed hash so that login takes the same time whether the e-mail exists or not. */
let dummyHash: Promise<string> | undefined;
export function dummyPasswordHash(): Promise<string> {
  dummyHash ??= hashPassword(randomBytes(16).toString("hex"));
  return dummyHash;
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export async function issueTokens(
  db: Queryable,
  config: ServerConfig,
  user: AuthUser,
  replacedTokenId?: string,
): Promise<{ accessToken: string; refreshToken: string; expiresIn: number }> {
  const accessToken = await new SignJWT({ role: user.role, ...(user.twoFactor ? { twoFactor: true } : {}) })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setIssuer("hawae-bloom")
    .setAudience("hawae-bloom-app")
    .setExpirationTime(`${config.accessTokenTtlSeconds}s`)
    .sign(config.jwtSecret);
  const refreshToken = randomBytes(32).toString("base64url");
  const id = randomUUID();
  await db.query(
    "INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, two_factor) VALUES ($1, $2, $3, now() + make_interval(hours => $4), $5)",
    [
      id,
      user.id,
      sha256(refreshToken),
      user.twoFactor ? STAFF_SESSION_HOURS : config.refreshTokenTtlDays * 24,
      Boolean(user.twoFactor),
    ],
  );
  if (replacedTokenId)
    await db.query("UPDATE refresh_tokens SET replaced_by = $2 WHERE id = $1", [replacedTokenId, id]);
  return { accessToken, refreshToken, expiresIn: config.accessTokenTtlSeconds };
}

export async function verifyAccessToken(config: ServerConfig, token: string): Promise<AuthUser | null> {
  try {
    const { payload } = await jwtVerify(token, config.jwtSecret, {
      issuer: "hawae-bloom",
      audience: "hawae-bloom-app",
      algorithms: ["HS256"],
    });
    const role = payload.role as Role;
    if (!payload.sub || !ROLES.includes(role)) return null;
    return { id: payload.sub, role, twoFactor: payload.twoFactor === true };
  } catch {
    return null;
  }
}

export type RefreshOutcome =
  { ok: true; user: AuthUser; tokenId: string } | { ok: false; reason: "invalid" | "reused" };

/**
 * Rotates a refresh token. Reusing a token that was already rotated is the
 * sign of a stolen token: every session of the user is revoked.
 *
 * One exception: within a day, if the token that replaced it was never used,
 * the phone most likely never received the answer (unstable network). The
 * unused replacement is revoked and a new one is issued. If both were in fact
 * received (theft), the next use of the revoked one closes every session.
 */
export async function consumeRefreshToken(db: Queryable, token: string): Promise<RefreshOutcome> {
  // Two renewals of the same patient are handled one after the other.
  await db.query(
    "SELECT id FROM users WHERE id = (SELECT user_id FROM refresh_tokens WHERE token_hash = $1) FOR UPDATE",
    [sha256(token)],
  );
  const rows = await db.query<{
    id: string;
    user_id: string;
    revoked_at: Date | null;
    expired: boolean;
    lost_answer: boolean;
    replaced_by: string | null;
    two_factor: boolean;
    role: Role;
    deleted_at: Date | null;
  }>(
    `SELECT t.id, t.user_id, t.revoked_at, t.expires_at < now() AS expired, t.replaced_by, t.two_factor,
            COALESCE(t.revoked_at > now() - interval '1 day' AND n.revoked_at IS NULL AND n.id IS NOT NULL, false) AS lost_answer,
            u.role, u.deleted_at
       FROM refresh_tokens t JOIN users u ON u.id = t.user_id
       LEFT JOIN refresh_tokens n ON n.id = t.replaced_by
      WHERE t.token_hash = $1`,
    [sha256(token)],
  );
  const row = rows[0];
  if (!row || row.expired || row.deleted_at) return { ok: false, reason: "invalid" };
  const user = { id: row.user_id, role: row.role, twoFactor: row.two_factor };
  if (row.revoked_at && row.lost_answer) {
    await db.query("UPDATE refresh_tokens SET revoked_at = now() WHERE id = $1", [row.replaced_by]);
    return { ok: true, user, tokenId: row.id };
  }
  if (row.revoked_at) {
    await db.query("UPDATE refresh_tokens SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL", [
      row.user_id,
    ]);
    return { ok: false, reason: "reused" };
  }
  await db.query("UPDATE refresh_tokens SET revoked_at = now() WHERE id = $1", [row.id]);
  return { ok: true, user, tokenId: row.id };
}

export async function revokeRefreshToken(db: Queryable, token: string): Promise<void> {
  await db.query("UPDATE refresh_tokens SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL", [
    sha256(token),
  ]);
}

/** Deletes expired sessions and password codes (nothing else refers to them). */
export async function purgeExpiredSessions(db: Queryable): Promise<void> {
  await db.query("DELETE FROM refresh_tokens WHERE expires_at < now()");
  await db.query("DELETE FROM password_resets WHERE expires_at < now()");
}
