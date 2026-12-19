import { dayIn } from "../day";
import { canOfferMission } from "../missions/engine";

describe("dayIn (Tunis day)", () => {
  it("changes day at midnight in Tunis, one hour before UTC", () => {
    expect(dayIn(new Date("2026-12-19T22:59:59Z"))).toBe("2026-12-19");
    expect(dayIn(new Date("2026-12-19T23:00:00Z"))).toBe("2026-12-20");
    expect(dayIn(new Date("2026-12-20T00:30:00Z"))).toBe("2026-12-20");
  });

  it("has no daylight saving shift in summer", () => {
    expect(dayIn(new Date("2026-07-15T22:59:00Z"))).toBe("2026-07-15");
    expect(dayIn(new Date("2026-07-15T23:00:00Z"))).toBe("2026-07-16");
  });

  it("handles year ends and leap days", () => {
    expect(dayIn(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
    expect(dayIn(new Date("2028-02-28T23:10:00Z"))).toBe("2028-02-29");
  });
});

describe("daily mission limit and the Tunis day", () => {
  const accepted = (at: string) => [{ missionSlug: "hydration", state: "ACCEPTED" as const, at }];

  it("offers a new daily mission just after midnight in Tunis", () => {
    // Accepted at 23:30 in Tunis on the 19th; it is 00:15 in Tunis on the 20th (still the 19th in UTC).
    expect(canOfferMission(accepted("2026-12-19T22:30:00Z"), new Date("2026-12-19T23:15:00Z"), "daily")).toBe(true);
  });

  it("counts a mission accepted after midnight in Tunis as today's", () => {
    // Accepted at 00:30 in Tunis on the 20th (23:30 UTC on the 19th).
    expect(canOfferMission(accepted("2026-12-19T23:30:00Z"), new Date("2026-12-20T10:00:00Z"), "daily")).toBe(false);
  });
});
