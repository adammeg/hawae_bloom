/**
 * The native SQLite/SQLCipher engine cannot run under Jest: these tests use an
 * in-memory fake that mimics it (encryption key check, SQLCipher detection) to
 * verify how the store behaves, not SQLCipher itself.
 */
type MockDb = {
  rows: Map<string, string>;
  fileKey: string | null;
  cipher: boolean;
};

const mockState: { secure: Map<string, string>; db: MockDb; opened: number } = {
  secure: new Map(),
  db: { rows: new Map(), fileKey: null, cipher: true },
  opened: 0,
};

jest.mock("expo-crypto", () => ({
  getRandomBytes: (count: number) => new Uint8Array(count).fill(171),
}));

jest.mock("expo-secure-store", () => ({
  AFTER_FIRST_UNLOCK: 0,
  getItemAsync: jest.fn(async (key: string) => mockState.secure.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => void mockState.secure.set(key, value)),
  deleteItemAsync: jest.fn(async (key: string) => void mockState.secure.delete(key)),
}));

jest.mock("expo-sqlite", () => ({
  openDatabaseAsync: jest.fn(async () => {
    mockState.opened += 1;
    let connectionKey: string | null = null;
    const assertReadable = () => {
      if (mockState.db.fileKey !== null && mockState.db.fileKey !== connectionKey)
        throw new Error("file is not a database");
    };
    return {
      execAsync: async (sql: string) => {
        const match = /PRAGMA key = "x'([0-9a-f]+)'"/.exec(sql);
        if (match) {
          connectionKey = match[1]!;
          return;
        }
        assertReadable();
        if (mockState.db.fileKey === null) mockState.db.fileKey = connectionKey;
      },
      getFirstAsync: async (sql: string, params?: string[]) => {
        if (sql.startsWith("PRAGMA cipher_version")) return mockState.db.cipher ? { cipher_version: "4.6.1" } : null;
        assertReadable();
        if (sql.includes("FROM sqlite_master")) return { count: mockState.db.rows.size };
        const value = mockState.db.rows.get(params![0]!);
        return value === undefined ? null : { value };
      },
      runAsync: async (sql: string, params: string[]) => {
        assertReadable();
        if (sql.startsWith("INSERT")) mockState.db.rows.set(params[0]!, params[1]!);
        if (sql === "DELETE FROM health_values;") mockState.db.rows.clear();
        else if (sql.startsWith("DELETE")) mockState.db.rows.delete(params[0]!);
        return { changes: 1, lastInsertRowId: 0 };
      },
      closeAsync: async () => undefined,
    };
  }),
}));

// Imported after the mocks. jest-expo runs as iOS, so the database path is used.
// eslint-disable-next-line import/first
import {
  __resetHealthStoreForTests,
  clearHealthStore,
  getHealthValue,
  removeHealthValue,
  setHealthValue,
} from "@/src/lib/health-store";

const DB_KEY_ITEM = "hawae-health-db-key-v1";

beforeEach(() => {
  mockState.secure = new Map();
  mockState.db = { rows: new Map(), fileKey: null, cipher: true };
  mockState.opened = 0;
  __resetHealthStoreForTests();
});

describe("encrypted health store", () => {
  it("creates a 256-bit key, keeps it in SecureStore and stores values in the database", async () => {
    await setHealthValue("hawae-patient-data-v1", '{"a":1}');
    expect(mockState.secure.get(DB_KEY_ITEM)).toMatch(/^[0-9a-f]{64}$/);
    expect(mockState.db.fileKey).toBe(mockState.secure.get(DB_KEY_ITEM));
    expect(mockState.db.rows.get("hawae-patient-data-v1")).toBe('{"a":1}');
    expect(mockState.secure.has("hawae-patient-data-v1")).toBe(false);
    expect(await getHealthValue("hawae-patient-data-v1")).toBe('{"a":1}');
  });

  it("erases every value at once, whichever screen wrote it", async () => {
    await setHealthValue("hawae-patient-data-v1", "a");
    await setHealthValue("hawae-life-journals-v1", "b");
    await clearHealthStore();
    expect(mockState.db.rows.size).toBe(0);
  });

  it("reuses one connection", async () => {
    await setHealthValue("k", "1");
    await getHealthValue("k");
    await removeHealthValue("k");
    expect(mockState.opened).toBe(1);
    expect(await getHealthValue("k")).toBeNull();
  });

  it("refuses to store anything when SQLCipher is not available (Expo Go)", async () => {
    mockState.db.cipher = false;
    await expect(setHealthValue("k", "secret")).rejects.toThrow(/SQLCipher/);
    expect(mockState.db.rows.size).toBe(0);
  });

  it("never overwrites a database encrypted with a different key", async () => {
    mockState.db.fileKey = "f".repeat(64);
    mockState.db.rows.set("hawae-patient-data-v1", "existing");
    await expect(getHealthValue("hawae-patient-data-v1")).rejects.toThrow(/not a database/);
    expect(mockState.db.rows.get("hawae-patient-data-v1")).toBe("existing");
  });

  it("can retry after a failed opening", async () => {
    mockState.db.cipher = false;
    await expect(getHealthValue("k")).rejects.toThrow();
    mockState.db.cipher = true;
    await expect(getHealthValue("k")).resolves.toBeNull();
  });
});

describe("migration from SecureStore", () => {
  it("moves a value written by an earlier version into the database, then deletes it", async () => {
    mockState.secure.set("hawae-patient-cycle-v1", '{"careMode":"pregnancy"}');
    expect(await getHealthValue("hawae-patient-cycle-v1")).toBe('{"careMode":"pregnancy"}');
    expect(mockState.db.rows.get("hawae-patient-cycle-v1")).toBe('{"careMode":"pregnancy"}');
    expect(mockState.secure.has("hawae-patient-cycle-v1")).toBe(false);
  });

  it("prefers the database once the value was migrated", async () => {
    mockState.secure.set("k", "old");
    await getHealthValue("k");
    await setHealthValue("k", "new");
    expect(await getHealthValue("k")).toBe("new");
  });

  it("keeps the SecureStore copy when the database cannot be opened", async () => {
    mockState.secure.set("k", "precious");
    mockState.db.cipher = false;
    await expect(getHealthValue("k")).rejects.toThrow();
    expect(mockState.secure.get("k")).toBe("precious");
  });
});
