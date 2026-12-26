import { getLocalValue, removeLocalValue, setLocalValue } from "@/src/lib/local-storage";
import { LANGUAGE } from "@/src/i18n/core";
import { tCommon } from "@/src/i18n/texts/common";

/**
 * Client of the Hawae Bloom backend (garden, missions, rewards, academy).
 *
 * - The access token lives in memory only; the refresh token is kept in
 *   SecureStore (Keychain / Keystore) and rotated at each use.
 * - Health data is never sent: the API only receives account data,
 *   consents, eligibility flags and gamification actions.
 */
const REFRESH_TOKEN_KEY = "hawae-bloom-refresh-token-v1";
const DEFAULT_TIMEOUT_MS = 12_000;

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Network unreachable or timed out: the caller may queue the action and retry later. */
/**
 * The Bloom server writes its messages in French. In another language, show a
 * translated message chosen from the HTTP status instead.
 */
function localizedError(status: number, serverMessage: string | undefined, fallback?: string): string {
  if (LANGUAGE === "fr" && serverMessage) return serverMessage;
  if (status === 401 && fallback) return tCommon("wrongCredentials");
  const known: Record<number, Parameters<typeof tCommon>[0]> = {
    400: "error400",
    401: "error401",
    403: "error403",
    404: "error404",
    409: "error409",
    422: "error422",
    429: "error429",
  };
  if (known[status]) return tCommon(known[status]);
  return fallback ?? tCommon("errorServer");
}

export class OfflineError extends Error {
  constructor() {
    super(tCommon("offline"));
    this.name = "OfflineError";
  }
}

let accessToken: string | null = null;
let refreshing: Promise<boolean> | null = null;
const listeners = new Set<(signedIn: boolean) => void>();

export function onSessionChange(listener: (signedIn: boolean) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function setSession(tokens: { accessToken: string; refreshToken: string } | null): Promise<void> {
  accessToken = tokens?.accessToken ?? null;
  if (tokens) await setLocalValue(REFRESH_TOKEN_KEY, tokens.refreshToken);
  else await removeLocalValue(REFRESH_TOKEN_KEY);
  listeners.forEach((listener) => listener(Boolean(tokens)));
}

export async function hasServerSession(): Promise<boolean> {
  return Boolean(accessToken || (await getLocalValue(REFRESH_TOKEN_KEY)));
}

export function isApiConfigured(): boolean {
  return API_URL.length > 0;
}

async function rawFetch(path: string, init: RequestInit & { timeoutMs?: number } = {}): Promise<Response> {
  if (!isApiConfigured()) throw new OfflineError();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), init.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  try {
    return await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal });
  } catch {
    throw new OfflineError();
  } finally {
    clearTimeout(timer);
  }
}

async function refreshSession(): Promise<boolean> {
  refreshing ??= (async () => {
    const refreshToken = await getLocalValue(REFRESH_TOKEN_KEY);
    if (!refreshToken) return false;
    const response = await rawFetch("/v1/auth/refresh", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!response.ok) {
      if (response.status === 401) await setSession(null);
      return false;
    }
    await setSession((await response.json()) as { accessToken: string; refreshToken: string });
    return true;
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown; auth?: boolean } = {},
): Promise<T> {
  const send = () =>
    rawFetch(path, {
      method: options.method ?? "GET",
      headers: {
        ...(options.body !== undefined ? { "content-type": "application/json" } : {}),
        ...(options.auth !== false && accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  if (options.auth !== false && !accessToken) await refreshSession();
  let response = await send();
  if (response.status === 401 && options.auth !== false && (await refreshSession())) response = await send();
  const body = response.headers.get("content-type")?.includes("json") ? await response.json() : null;
  if (!response.ok)
    throw new ApiError(
      response.status,
      localizedError(response.status, (body as { error?: string } | null)?.error),
      (body as { details?: unknown } | null)?.details,
    );
  return body as T;
}

export type ServerUser = { id: string; email: string; firstName: string; role: string };

/**
 * Links the local account to the server account with the same e-mail and
 * password: creates it if needed, otherwise signs in. One identity, no second
 * authentication system.
 */
export async function linkServerAccount(input: {
  email: string;
  password: string;
  firstName: string;
  privacyPolicyVersion: string;
}): Promise<ServerUser> {
  const register = await rawFetch("/v1/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (register.ok) {
    const body = (await register.json()) as { user: ServerUser; accessToken: string; refreshToken: string };
    await setSession(body);
    return body.user;
  }
  if (register.status !== 409) {
    const body = (await register.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(register.status, localizedError(register.status, body?.error, tCommon("registerFailed")));
  }
  const login = await rawFetch("/v1/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: input.email, password: input.password }),
  });
  const body = (await login.json().catch(() => null)) as {
    user: ServerUser;
    accessToken: string;
    refreshToken: string;
    error?: string;
  } | null;
  if (!login.ok || !body)
    throw new ApiError(login.status, localizedError(login.status, body?.error, tCommon("loginFailed")));
  await setSession(body);
  return body.user;
}

/** Asks for a code by e-mail. The answer is the same whether the address has an account or not. */
export async function requestPasswordReset(email: string): Promise<void> {
  await api("/v1/auth/forgot-password", { method: "POST", body: { email, language: LANGUAGE }, auth: false });
}

/** Chooses a new password with the code. `keepSession`: stay signed in to the server on this phone. */
export async function confirmPasswordReset(
  input: { email: string; code: string; password: string },
  keepSession: boolean,
): Promise<void> {
  const tokens = await api<{ accessToken: string; refreshToken: string }>("/v1/auth/reset-password", {
    method: "POST",
    body: input,
    auth: false,
  });
  if (keepSession) await setSession(tokens);
}

export async function signOutServer(): Promise<void> {
  const refreshToken = await getLocalValue(REFRESH_TOKEN_KEY);
  if (refreshToken)
    await rawFetch("/v1/auth/logout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    }).catch(() => undefined);
  await setSession(null);
}

/**
 * Deletes the online account. Without a session on this phone (expired,
 * signed out), signs in first; does nothing when no online account answers to
 * these credentials.
 */
export async function deleteServerAccount(email: string, password: string): Promise<void> {
  if (!(await hasServerSession())) {
    const login = await rawFetch("/v1/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (login.status === 401) return;
    if (!login.ok) throw new ApiError(login.status, localizedError(login.status, undefined));
    accessToken = ((await login.json()) as { accessToken: string }).accessToken;
  }
  await api("/v1/me", { method: "DELETE", body: { password } });
  await setSession(null);
}

/** Test helper. */
export function __setAccessTokenForTests(token: string | null): void {
  accessToken = token;
}
