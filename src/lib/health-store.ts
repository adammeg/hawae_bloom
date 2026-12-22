import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import * as SQLite from "expo-sqlite";

/**
 * Storage for health data (cycle, pregnancy, PMA, symptoms, measurements…).
 *
 * On iOS and Android the data lives in a SQLite database encrypted with
 * SQLCipher (`app.json` → expo-sqlite `useSQLCipher`). The 256-bit key is
 * generated on the phone and kept in the Keychain / Keystore via SecureStore.
 * If SQLCipher is not available (for example in Expo Go), the store refuses to
 * work rather than write health data unencrypted: use a development build.
 *
 * The web build uses `health-store.web.ts` (localStorage, not encrypted): it
 * is a preview, not a target for real patient data.
 *
 * Values written by earlier versions directly in SecureStore are moved into
 * the database the first time they are read, then removed from SecureStore.
 */
const DATABASE_NAME = "hawae-health.db";
const KEY_ITEM = "hawae-health-db-key-v1";
// Readable after the first unlock so that reminders firing in the background
// can still open the database; encrypted backups keep it with the database.
const KEY_OPTIONS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK };

export class HealthStoreUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HealthStoreUnavailableError";
  }
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function databaseKey(): Promise<string> {
  const existing = await SecureStore.getItemAsync(KEY_ITEM, KEY_OPTIONS);
  if (existing) {
    if (!/^[0-9a-f]{64}$/.test(existing)) throw new HealthStoreUnavailableError("Invalid database key");
    return existing;
  }
  const created = toHex(Crypto.getRandomBytes(32));
  // Saved before the database is created: a crash in between must never leave
  // an encrypted database whose key was lost.
  await SecureStore.setItemAsync(KEY_ITEM, created, KEY_OPTIONS);
  return created;
}

async function openEncryptedDatabase(): Promise<SQLite.SQLiteDatabase> {
  const key = await databaseKey();
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  try {
    // Must be the first statement on the connection.
    await db.execAsync(`PRAGMA key = "x'${key}'";`);
    const cipher = await db.getFirstAsync<{ cipher_version?: string }>("PRAGMA cipher_version;");
    if (!cipher?.cipher_version) {
      throw new HealthStoreUnavailableError(
        "SQLCipher is not available: refusing to store health data unencrypted. Use a development build, not Expo Go.",
      );
    }
    // Fails ("file is not a database") if the file was encrypted with another key.
    await db.getFirstAsync("SELECT count(*) AS count FROM sqlite_master;");
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS health_values (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);
    return db;
  } catch (error) {
    await db.closeAsync().catch(() => undefined);
    throw error;
  }
}

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

function database(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openEncryptedDatabase().catch((error: unknown) => {
      databasePromise = null; // allow "Réessayer" to try again
      throw error;
    });
  }
  return databasePromise;
}

async function readRow(db: SQLite.SQLiteDatabase, key: string): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>("SELECT value FROM health_values WHERE key = ?;", [key]);
  return row?.value ?? null;
}

async function writeRow(db: SQLite.SQLiteDatabase, key: string, value: string): Promise<void> {
  await db.runAsync(
    "INSERT INTO health_values (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at;",
    [key, value, new Date().toISOString()],
  );
}

export async function getHealthValue(key: string): Promise<string | null> {
  const db = await database();
  const stored = await readRow(db, key);
  if (stored !== null) return stored;

  // One-time move of data written by earlier versions in SecureStore.
  const legacy = await SecureStore.getItemAsync(key);
  if (legacy === null) return null;
  await writeRow(db, key, legacy);
  if ((await readRow(db, key)) !== legacy)
    throw new HealthStoreUnavailableError(`Migration of ${key} could not be verified`);
  await SecureStore.deleteItemAsync(key);
  return legacy;
}

export async function setHealthValue(key: string, value: string): Promise<void> {
  await writeRow(await database(), key, value);
}

export async function removeHealthValue(key: string): Promise<void> {
  await (await database()).runAsync("DELETE FROM health_values WHERE key = ?;", [key]);
  await SecureStore.deleteItemAsync(key).catch(() => undefined);
}

/** Deletes every health value, whichever screen wrote it (device wipe). */
export async function clearHealthStore(): Promise<void> {
  await (await database()).runAsync("DELETE FROM health_values;", []);
}

/** Test helper: forget the cached connection. */
export function __resetHealthStoreForTests(): void {
  databasePromise = null;
}
