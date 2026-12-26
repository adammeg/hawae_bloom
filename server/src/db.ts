import { mkdir, readdir, readFile } from "node:fs/promises";

/**
 * Minimal database layer: parameterised SQL only (no string interpolation of
 * values), the same interface for PGlite (development, tests) and PostgreSQL
 * (production).
 */
export type Row = Record<string, unknown>;

export type Queryable = {
  query<T extends Row = Row>(sql: string, params?: unknown[]): Promise<T[]>;
};

export type Db = Queryable & {
  /** Runs `fn` in a transaction: everything is committed or nothing is. */
  transaction<T>(fn: (tx: Queryable) => Promise<T>): Promise<T>;
  /** Executes a multi-statement script (migrations only, no parameters). */
  exec(sql: string): Promise<void>;
  close(): Promise<void>;
};

export async function openPglite(dataDir?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  if (dataDir) await mkdir(dataDir, { recursive: true });
  const pg = dataDir ? await PGlite.create(dataDir) : await PGlite.create();
  const wrap = (runner: { query: (sql: string, params?: unknown[]) => Promise<{ rows: unknown[] }> }): Queryable => ({
    async query<T extends Row>(sql: string, params: unknown[] = []) {
      return (await runner.query(sql, params)).rows as T[];
    },
  });
  return {
    ...wrap(pg),
    transaction: (fn) => pg.transaction((tx) => fn(wrap(tx))),
    exec: async (sql) => {
      await pg.exec(sql);
    },
    close: () => pg.close(),
  };
}

/**
 * JSON parameters are already strings (JSON.stringify at every call, as PGlite
 * expects). By default the postgres driver would encode them a second time and
 * store a JSON *string* instead of an object: strings are passed through.
 */
export const POSTGRES_OPTIONS = {
  max: 10,
  idle_timeout: 30,
  prepare: true,
  types: {
    json: {
      to: 114,
      from: [114, 3802],
      serialize: (value: unknown) => (typeof value === "string" ? value : JSON.stringify(value)),
      parse: (value: string) => JSON.parse(value) as unknown,
    },
  },
};

export async function openPostgres(url: string): Promise<Db> {
  const { default: postgres } = await import("postgres");
  const sql = postgres(url, POSTGRES_OPTIONS);
  const wrap = (runner: { unsafe: (query: string, params?: never[]) => Promise<unknown[]> }): Queryable => ({
    async query<T extends Row>(text: string, params: unknown[] = []) {
      return (await runner.unsafe(text, params as never[])) as T[];
    },
  });
  return {
    ...wrap(sql),
    transaction: <T>(fn: (tx: Queryable) => Promise<T>) =>
      sql.begin((tx) => fn(wrap(tx as unknown as typeof sql))) as unknown as Promise<T>,
    exec: async (script) => {
      await sql.unsafe(script);
    },
    close: () => sql.end(),
  };
}

const MIGRATIONS_DIR = new URL("../migrations/", import.meta.url);

/** Applies pending migrations in order, each in its own transaction. */
export async function migrate(db: Db): Promise<string[]> {
  await db.exec(
    "CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
  );
  const applied = new Set(
    (await db.query<{ version: string }>("SELECT version FROM schema_migrations")).map((row) => row.version),
  );
  const files = (await readdir(MIGRATIONS_DIR)).filter((file) => file.endsWith(".sql")).sort();
  const done: string[] = [];
  for (const file of files) {
    if (applied.has(file)) continue;
    const script = await readFile(new URL(file, MIGRATIONS_DIR), "utf8");
    await db.exec(
      `BEGIN;\n${script}\nINSERT INTO schema_migrations (version) VALUES ('${file.replace(/'/g, "")}');\nCOMMIT;`,
    );
    done.push(file);
  }
  return done;
}
