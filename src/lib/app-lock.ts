import * as Crypto from "expo-crypto";
import { getLocalValue, removeLocalValue, setLocalValue } from "@/src/lib/local-storage";

/**
 * App lock: a 4-digit code, optionally with Face ID / fingerprint, asked when
 * the app opens and when it comes back after a delay. Stored in the phone's
 * secure storage (Keychain / Keystore); the code itself is never stored, only
 * a salted hash.
 */
export const LOCK_STORAGE_KEY = "hawae-app-lock-v1";
export const PIN_LENGTH = 4;
const HASH_ROUNDS = 500;
/** Wrong codes allowed before a pause. */
export const MAX_ATTEMPTS = 5;
/** Delays offered for locking again after the app goes to the background. */
export const LOCK_DELAYS = [0, 60, 300] as const;
export type LockDelay = (typeof LOCK_DELAYS)[number];

export type LockConfig = {
  enabled: boolean;
  pinHash: string;
  salt: string;
  biometrics: boolean;
  lockAfterSeconds: LockDelay;
};

export function isValidPin(pin: string): boolean {
  return new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin);
}

/** Whether the app must be locked when it comes back to the foreground. */
export function shouldLockOnReturn(backgroundAt: number | null, now: number, lockAfterSeconds: number): boolean {
  if (backgroundAt === null) return false;
  return now - backgroundAt >= lockAfterSeconds * 1000;
}

/** Pause imposed after too many wrong codes: 30 s, then doubling, at most 15 min. */
export function lockoutSeconds(failedAttempts: number): number {
  if (failedAttempts < MAX_ATTEMPTS) return 0;
  return Math.min(900, 30 * 2 ** (failedAttempts - MAX_ATTEMPTS));
}

async function hashPin(pin: string, salt: string): Promise<string> {
  let digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
  for (let round = 1; round < HASH_ROUNDS; round += 1)
    digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${digest}`);
  return digest;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return diff === 0;
}

export async function loadLockConfig(): Promise<LockConfig | null> {
  const raw = await getLocalValue(LOCK_STORAGE_KEY);
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<LockConfig>;
    if (!value.enabled || typeof value.pinHash !== "string" || typeof value.salt !== "string") return null;
    const delay = LOCK_DELAYS.includes(value.lockAfterSeconds as LockDelay)
      ? (value.lockAfterSeconds as LockDelay)
      : 60;
    return {
      enabled: true,
      pinHash: value.pinHash,
      salt: value.salt,
      biometrics: Boolean(value.biometrics),
      lockAfterSeconds: delay,
    };
  } catch {
    return null;
  }
}

export async function saveLockConfig(config: LockConfig): Promise<void> {
  await setLocalValue(LOCK_STORAGE_KEY, JSON.stringify(config));
}

export async function clearLockConfig(): Promise<void> {
  await removeLocalValue(LOCK_STORAGE_KEY);
}

export async function createLockConfig(
  pin: string,
  options: Pick<LockConfig, "biometrics" | "lockAfterSeconds">,
): Promise<LockConfig> {
  const salt = Array.from(Crypto.getRandomBytes(16), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return { enabled: true, salt, pinHash: await hashPin(pin, salt), ...options };
}

export async function verifyPin(config: LockConfig, pin: string): Promise<boolean> {
  return constantTimeEqual(await hashPin(pin, config.salt), config.pinHash);
}
