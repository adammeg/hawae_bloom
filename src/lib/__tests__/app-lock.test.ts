import { isValidPin, lockoutSeconds, MAX_ATTEMPTS, shouldLockOnReturn } from "@/src/lib/app-lock";

describe("app lock rules", () => {
  it("accepts exactly 4 digits", () => {
    expect(isValidPin("1234")).toBe(true);
    expect(isValidPin("123")).toBe(false);
    expect(isValidPin("12a4")).toBe(false);
    expect(isValidPin("12345")).toBe(false);
  });

  it("locks again after the chosen delay in the background", () => {
    expect(shouldLockOnReturn(null, 10_000, 0)).toBe(false);
    expect(shouldLockOnReturn(0, 0, 0)).toBe(true);
    expect(shouldLockOnReturn(0, 59_000, 60)).toBe(false);
    expect(shouldLockOnReturn(0, 60_000, 60)).toBe(true);
  });

  it("pauses after too many wrong codes, longer each time, at most 15 minutes", () => {
    expect(lockoutSeconds(MAX_ATTEMPTS - 1)).toBe(0);
    expect(lockoutSeconds(MAX_ATTEMPTS)).toBe(30);
    expect(lockoutSeconds(MAX_ATTEMPTS + 1)).toBe(60);
    expect(lockoutSeconds(MAX_ATTEMPTS + 10)).toBe(900);
  });
});
