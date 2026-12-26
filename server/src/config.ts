import { DEFAULT_MISSION_CONFIG, type MissionEngineConfig } from "../../shared/missions/engine";

export type ServerConfig = {
  port: number;
  host: string;
  /** PostgreSQL URL in production; otherwise PGlite (directory, or in memory when empty). */
  databaseUrl?: string;
  pgliteDir?: string;
  jwtSecret: Uint8Array;
  accessTokenTtlSeconds: number;
  refreshTokenTtlDays: number;
  corsOrigins: string[];
  /** Sign-in attempts allowed per minute and per IP. */
  authRateLimitPerMinute: number;
  /** Session renewals per minute and per IP: high, because many patients share one address (mobile operator, clinic Wi-Fi). */
  refreshRateLimitPerMinute: number;
  /** Failed sign-ins allowed per account in 15 minutes, whatever the IP. */
  maxFailedLogins: number;
  /** Reverse proxies in front of the server: only the addresses they add are trusted. */
  trustedProxyHops: number;
  /** Salt for the pseudonymous retention hashes. */
  analyticsSalt: string;
  /** Forgotten passwords and newsletter: absent, nothing can be sent and the app and dashboard say so. */
  mail?: { smtpUrl: string; from: string; publicUrl: string };
  missions: MissionEngineConfig;
  /** Random source for draws (seeds are stored for audit; tests inject a deterministic one). */
  randomSeed: () => number;
  production: boolean;
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const production = env.NODE_ENV === "production";
  const secret = env.JWT_SECRET ?? (production ? "" : "dev-only-secret-change-me-dev-only-secret");
  if (secret.length < 32) throw new Error("JWT_SECRET doit contenir au moins 32 caractères.");
  if (production && !env.DATABASE_URL) throw new Error("DATABASE_URL est obligatoire en production.");
  if (production && !env.ANALYTICS_SALT) throw new Error("ANALYTICS_SALT est obligatoire en production.");
  const trustedProxyHops = Number(env.TRUSTED_PROXY_HOPS ?? (production ? 1 : 0));
  if (!Number.isInteger(trustedProxyHops) || trustedProxyHops < 0)
    throw new Error("TRUSTED_PROXY_HOPS doit être un nombre entier (0, 1, 2…).");
  if (production && env.ALLOW_UNREVIEWED_CONTENT === "true")
    throw new Error("ALLOW_UNREVIEWED_CONTENT est interdit en production.");
  const mailSettings = [env.SMTP_URL, env.MAIL_FROM, env.PUBLIC_URL];
  if (mailSettings.some(Boolean) && !mailSettings.every(Boolean))
    throw new Error("SMTP_URL, MAIL_FROM et PUBLIC_URL doivent être définis ensemble.");
  return {
    port: Number(env.PORT ?? 3000),
    host: env.HOST ?? "0.0.0.0",
    databaseUrl: env.DATABASE_URL,
    pgliteDir: env.PGLITE_DIR,
    jwtSecret: new TextEncoder().encode(secret),
    accessTokenTtlSeconds: Number(env.ACCESS_TOKEN_TTL_SECONDS ?? 900),
    refreshTokenTtlDays: Number(env.REFRESH_TOKEN_TTL_DAYS ?? 30),
    authRateLimitPerMinute: Number(env.AUTH_RATE_LIMIT_PER_MINUTE ?? 10),
    refreshRateLimitPerMinute: Number(env.REFRESH_RATE_LIMIT_PER_MINUTE ?? 300),
    maxFailedLogins: Number(env.MAX_FAILED_LOGINS ?? 10),
    trustedProxyHops,
    corsOrigins: (env.CORS_ORIGINS ?? (production ? "" : "http://localhost:8081"))
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
    analyticsSalt: env.ANALYTICS_SALT ?? "dev-analytics-salt",
    mail: env.SMTP_URL
      ? { smtpUrl: env.SMTP_URL, from: env.MAIL_FROM!, publicUrl: env.PUBLIC_URL!.replace(/\/$/, "") }
      : undefined,
    missions: {
      ...DEFAULT_MISSION_CONFIG,
      allowUnreviewedContent: !production && env.ALLOW_UNREVIEWED_CONTENT === "true",
    },
    randomSeed: () => crypto.getRandomValues(new Uint32Array(1))[0]!,
    production,
  };
}
