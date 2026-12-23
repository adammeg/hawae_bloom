import * as Crypto from "expo-crypto";
import { getLocalValue, removeLocalValue, setLocalValue } from "@/src/lib/local-storage";
import { tCommon } from "@/src/i18n/texts/common";

const ACCOUNT_KEY = "hawae-patient-account-v1";
const SESSION_KEY = "hawae-patient-session-v1";
const PRIVACY_CONSENT_KEY = "hawae-patient-privacy-consent-v1";

export type PrivacyConsent = { version: string; acceptedAt: string };

/**
 * Local, single-account authentication for the offline MVP.
 *
 * The health data on this phone belongs to the one account created here, so a
 * second account can never be registered on top of it (that used to overwrite
 * the account and expose the previous patient's data). Starting over requires
 * wiping the device data explicitly.
 *
 * Passwords are stored as a salted, iterated SHA-256 hash. This is an interim
 * measure: real authentication must move to the HawaeMD API.
 */
const HASH_ITERATIONS = 1000;

export type AuthUser = {
  email: string;
  firstName: string;
};

type StoredAccount = AuthUser & {
  passwordHash?: string;
  salt?: string;
  iterations?: number;
  /** Plain-text password written by version 0.1.0; migrated on next login. */
  password?: string;
};

export type RegisterInput = AuthUser & {
  password: string;
};

export class AccountExistsError extends Error {
  constructor() {
    super(tCommon("accountExists"));
    this.name = "AccountExistsError";
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password: string, salt: string, iterations: number): Promise<string> {
  let digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
  for (let index = 1; index < iterations; index += 1) {
    digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${digest}`);
  }
  return digest;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return diff === 0;
}

async function createCredentials(
  password: string,
): Promise<Required<Pick<StoredAccount, "passwordHash" | "salt" | "iterations">>> {
  const salt = toHex(Crypto.getRandomBytes(16));
  return { salt, iterations: HASH_ITERATIONS, passwordHash: await hashPassword(password, salt, HASH_ITERATIONS) };
}

function parseUser(raw: string | null): AuthUser | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<AuthUser>;
    if (typeof value.email !== "string" || typeof value.firstName !== "string") return null;
    return { email: normalizeEmail(value.email), firstName: value.firstName.trim() };
  } catch {
    return null;
  }
}

export async function hasAccount(): Promise<boolean> {
  return Boolean(await getLocalValue(ACCOUNT_KEY));
}

export async function restoreSession(): Promise<AuthUser | null> {
  return parseUser(await getLocalValue(SESSION_KEY));
}

export async function register(input: RegisterInput): Promise<AuthUser> {
  // Any existing account (even one that cannot be parsed) owns the data stored
  // on this phone: never overwrite it.
  if (await getLocalValue(ACCOUNT_KEY)) throw new AccountExistsError();

  const user = { email: normalizeEmail(input.email), firstName: input.firstName.trim() };
  const account: StoredAccount = { ...user, ...(await createCredentials(input.password)) };
  await setLocalValue(ACCOUNT_KEY, JSON.stringify(account));
  await setLocalValue(SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function login(emailInput: string, password: string): Promise<AuthUser> {
  const raw = await getLocalValue(ACCOUNT_KEY);
  if (!raw) throw new Error(tCommon("noAccount"));

  let account: StoredAccount;
  try {
    account = JSON.parse(raw) as StoredAccount;
  } catch {
    throw new Error(tCommon("unreadableAccount"));
  }

  const emailMatches = normalizeEmail(account.email) === normalizeEmail(emailInput);
  let passwordMatches = false;
  if (account.passwordHash && account.salt) {
    const candidate = await hashPassword(password, account.salt, account.iterations ?? HASH_ITERATIONS);
    passwordMatches = constantTimeEqual(candidate, account.passwordHash);
  } else if (typeof account.password === "string") {
    passwordMatches = constantTimeEqual(account.password, password);
  }

  if (!emailMatches || !passwordMatches) {
    throw new Error(tCommon("wrongCredentials"));
  }

  if (!account.passwordHash) {
    // Migrate accounts created by version 0.1.0 away from the plain-text password.
    const { password: _legacyPassword, ...rest } = account;
    await setLocalValue(ACCOUNT_KEY, JSON.stringify({ ...rest, ...(await createCredentials(password)) }));
  }

  const user = { email: normalizeEmail(account.email), firstName: account.firstName.trim() };
  await setLocalValue(SESSION_KEY, JSON.stringify(user));
  return user;
}

/** Whether this address is the account of this phone; null when the phone has no account. */
export async function isPhoneAccount(email: string): Promise<boolean | null> {
  const raw = await getLocalValue(ACCOUNT_KEY);
  if (!raw) return null;
  // An account that cannot be read protects data all the same: never "no account".
  const account = parseUser(raw);
  return account !== null && account.email === normalizeEmail(email);
}

/**
 * New password for the account of this phone, once the server has checked the
 * code sent to its address. The health data is kept: it belongs to the same person.
 */
export async function replacePassword(email: string, password: string): Promise<AuthUser> {
  const raw = await getLocalValue(ACCOUNT_KEY);
  const user = parseUser(raw);
  if (!raw || !user || user.email !== normalizeEmail(email)) throw new Error(tCommon("wrongCredentials"));
  // `user` only: a plain-text password left by version 0.1.0 disappears.
  await setLocalValue(ACCOUNT_KEY, JSON.stringify({ ...user, ...(await createCredentials(password)) }));
  await setLocalValue(SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function logout(): Promise<void> {
  await removeLocalValue(SESSION_KEY);
}

/** Explicit consent to the privacy policy (health data processing), with the accepted version. */
export async function getPrivacyConsent(): Promise<PrivacyConsent | null> {
  const raw = await getLocalValue(PRIVACY_CONSENT_KEY);
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<PrivacyConsent>;
    return typeof value.version === "string" && typeof value.acceptedAt === "string"
      ? { version: value.version, acceptedAt: value.acceptedAt }
      : null;
  } catch {
    return null;
  }
}

export async function savePrivacyConsent(version: string): Promise<PrivacyConsent> {
  const consent = { version, acceptedAt: new Date().toISOString() };
  await setLocalValue(PRIVACY_CONSENT_KEY, JSON.stringify(consent));
  return consent;
}

/** Removes the account, its session and its consent. Health data is wiped by the caller. */
export async function deleteAccount(): Promise<void> {
  await removeLocalValue(SESSION_KEY);
  await removeLocalValue(PRIVACY_CONSENT_KEY);
  await removeLocalValue(ACCOUNT_KEY);
}
