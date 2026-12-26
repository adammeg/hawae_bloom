import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import type { ServerConfig } from "./config";
import type { Db } from "./db";
import { audit, HttpError } from "./services";

const STEP_SECONDS = 30;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
/** Wrong codes tolerated: beyond that, guessing a code would take centuries. */
const MAX_FAILURES = { quarterHour: 5, day: 20 };
const RECOVERY_CODES = 8;

export function base32(bytes: Uint8Array): string {
  let bits = "";
  for (const byte of bytes) bits += byte.toString(2).padStart(8, "0");
  return (bits.match(/.{1,5}/g) ?? []).map((part) => ALPHABET[parseInt(part.padEnd(5, "0"), 2)]).join("");
}

export const stepAt = (time: number) => Math.floor(time / 1000 / STEP_SECONDS);

/** The 6-digit code of an authenticator app (HMAC-SHA1, 30 seconds). */
export function codeAt(secret: Uint8Array, step: number): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const digest = createHmac("sha1", secret).update(counter).digest();
  const offset = digest[digest.length - 1]! & 15;
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

const keyOf = (config: ServerConfig) => Buffer.from(hkdfSync("sha256", config.jwtSecret, "", "two-factor-secret", 32));

function encrypt(config: ServerConfig, secret: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyOf(config), iv);
  const data = Buffer.concat([cipher.update(secret), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64");
}

function decrypt(config: ServerConfig, stored: string): Buffer {
  const raw = Buffer.from(stored, "base64");
  const decipher = createDecipheriv("aes-256-gcm", keyOf(config), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  try {
    return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]);
  } catch {
    // JWT_SECRET was replaced since: the codes can no longer be checked.
    throw new HttpError(409, "La clé du serveur a changé : le code à 6 chiffres doit être réinitialisé (reset-2fa).");
  }
}

const hashRecovery = (code: string) => createHash("sha256").update(code).digest("hex");
const sameText = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Starts the set-up: a new secret, inactive until a first code is given. Refused when already active. */
export async function startTwoFactor(db: Db, config: ServerConfig, userId: string, email: string) {
  const secret = randomBytes(20);
  const rows = await db.query(
    `INSERT INTO two_factor (user_id, secret) VALUES ($1, $2)
     ON CONFLICT (user_id) DO UPDATE SET secret = EXCLUDED.secret WHERE two_factor.enabled_at IS NULL
     RETURNING user_id`,
    [userId, encrypt(config, secret)],
  );
  // Otherwise a stolen password would be enough to replace the owner's phone.
  if (!rows.length) throw new HttpError(409, "Le code à 6 chiffres est déjà activé pour ce compte.");
  const key = base32(secret);
  const account = encodeURIComponent(`Hawae Bloom:${email}`);
  return { key, uri: `otpauth://totp/${account}?secret=${key}&issuer=Hawae%20Bloom&digits=6&period=${STEP_SECONDS}` };
}

/**
 * Checks a code (or a recovery code, used once). The first correct code
 * activates the protection and returns the recovery codes, shown only then.
 */
export async function checkTwoFactor(
  db: Db,
  config: ServerConfig,
  userId: string,
  given: string,
  now = Date.now(),
): Promise<{ recoveryCodes?: string[] }> {
  const code = given.replace(/[\s-]/g, "").toUpperCase();
  // The refusal is recorded in the same transaction, then reported: an error inside would erase it.
  const result = await db.transaction(async (tx) => {
    const [row] = await tx.query<{ secret: string; enabled: boolean; last_step: string; recovery_hashes: string[] }>(
      "SELECT secret, enabled_at IS NOT NULL AS enabled, last_step, recovery_hashes FROM two_factor WHERE user_id = $1 FOR UPDATE",
      [userId],
    );
    if (!row) return { error: new HttpError(409, "Le code à 6 chiffres n'est pas encore configuré.") };
    const [failures] = await tx.query<{ recent: number; day: number }>(
      `SELECT count(*) FILTER (WHERE created_at > now() - interval '15 minutes')::int AS recent, count(*)::int AS day
       FROM audit_log WHERE action = 'account.two_factor_failed' AND actor_id = $1 AND created_at > now() - interval '1 day'`,
      [userId],
    );
    if (failures!.recent >= MAX_FAILURES.quarterHour || failures!.day >= MAX_FAILURES.day)
      return { error: new HttpError(429, "Trop de codes refusés. Réessayez plus tard.") };

    const secret = decrypt(config, row.secret);
    const current = stepAt(now);
    // One step of tolerance: the clock of a phone is rarely exact.
    const step = [current, current - 1, current + 1].find(
      (candidate) => candidate > Number(row.last_step) && sameText(codeAt(secret, candidate), code),
    );
    if (step !== undefined) {
      if (row.enabled) {
        await tx.query("UPDATE two_factor SET last_step = $2 WHERE user_id = $1", [userId, step]);
        return {};
      }
      const recoveryCodes = Array.from({ length: RECOVERY_CODES }, () => base32(randomBytes(10)));
      await tx.query(
        "UPDATE two_factor SET enabled_at = now(), last_step = $2, recovery_hashes = $3 WHERE user_id = $1",
        [userId, step, recoveryCodes.map(hashRecovery)],
      );
      await audit(tx, userId, "admin.two_factor.enabled");
      return { recoveryCodes: recoveryCodes.map((value) => value.match(/.{4}/g)!.join("-")) };
    }
    if (row.enabled && row.recovery_hashes.includes(hashRecovery(code))) {
      await tx.query("UPDATE two_factor SET recovery_hashes = array_remove(recovery_hashes, $2) WHERE user_id = $1", [
        userId,
        hashRecovery(code),
      ]);
      await audit(tx, userId, "admin.two_factor.recovery_used", undefined, { left: row.recovery_hashes.length - 1 });
      return {};
    }
    await audit(tx, userId, "account.two_factor_failed");
    return { error: new HttpError(403, "Code incorrect. Attendez le suivant si besoin, puis réessayez.") };
  });
  if ("error" in result && result.error) throw result.error;
  return result as { recoveryCodes?: string[] };
}

/** Lost phone: the account sets up a new one at its next sign-in. Its sessions are closed. */
export async function resetTwoFactor(db: Db, userId: string, actor: string | null): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.query("DELETE FROM two_factor WHERE user_id = $1", [userId]);
    await tx.query("UPDATE refresh_tokens SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL", [userId]);
    await audit(tx, actor, "admin.two_factor.reset", userId);
  });
}
