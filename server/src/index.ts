import { buildApp } from "./app";
import { purgeExpiredSessions } from "./auth";
import { seedCatalog } from "./catalog";
import { loadConfig } from "./config";
import { createMailer } from "./newsletter";
import { migrate, openPglite, openPostgres } from "./db";

const config = loadConfig();
const db = config.databaseUrl ? await openPostgres(config.databaseUrl) : await openPglite(config.pgliteDir);
await migrate(db);
await seedCatalog(db);
const app = await buildApp({ db, config, mailer: config.mail && createMailer(config.mail) });

await purgeExpiredSessions(db);
const purge = setInterval(
  () => void purgeExpiredSessions(db).catch((error: unknown) => app.log.error(error)),
  24 * 3_600_000,
);

const shutdown = async () => {
  clearInterval(purge);
  await app.close();
  await db.close();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

await app.listen({ port: config.port, host: config.host });
console.log(
  `Hawae Bloom API sur http://${config.host}:${config.port} (${config.databaseUrl ? "PostgreSQL" : `PGlite ${config.pgliteDir ?? "en mémoire"}`})`,
);
