import { isPhoneAccount, login, logout, register, replacePassword, restoreSession } from "@/src/lib/auth-service";

const mockStore = new Map<string, string>();
jest.mock("@/src/lib/local-storage", () => ({
  getLocalValue: async (key: string) => mockStore.get(key) ?? null,
  setLocalValue: async (key: string, value: string) => void mockStore.set(key, value),
  removeLocalValue: async (key: string) => void mockStore.delete(key),
}));
jest.mock("expo-crypto", () => {
  const { createHash, randomBytes } = jest.requireActual("crypto");
  return {
    CryptoDigestAlgorithm: { SHA256: "sha256" },
    digestStringAsync: async (_: string, text: string) => createHash("sha256").update(text).digest("hex"),
    getRandomBytes: (length: number) => new Uint8Array(randomBytes(length)),
  };
});

beforeEach(() => mockStore.clear());
const account = { email: "lina@test.local", firstName: "Lina", password: "ancien-secret" };

it("replaces the password of this phone's account and signs in", async () => {
  await register(account);
  await logout();
  expect(await replacePassword(" Lina@Test.local ", "nouveau-secret")).toEqual({
    email: "lina@test.local",
    firstName: "Lina",
  });
  expect(await restoreSession()).toMatchObject({ email: "lina@test.local" });
  await expect(login(account.email, "ancien-secret")).rejects.toThrow();
  await expect(login(account.email, "nouveau-secret")).resolves.toMatchObject({ firstName: "Lina" });
});

it("never opens the phone's data to another address", async () => {
  await register(account);
  await logout();
  expect(await isPhoneAccount("autre@test.local")).toBe(false);
  await expect(replacePassword("autre@test.local", "nouveau-secret")).rejects.toThrow();
  expect(await restoreSession()).toBeNull();
  await expect(login(account.email, "ancien-secret")).resolves.toBeDefined();
});

it("tells a phone without account from an unreadable one", async () => {
  expect(await isPhoneAccount(account.email)).toBeNull();
  mockStore.set("hawae-patient-account-v1", "{illisible");
  expect(await isPhoneAccount(account.email)).toBe(false);
});

it("removes a plain-text password left by the first version", async () => {
  mockStore.set("hawae-patient-account-v1", JSON.stringify(account));
  await replacePassword(account.email, "nouveau-secret");
  expect(mockStore.get("hawae-patient-account-v1")).not.toContain("ancien-secret");
});
