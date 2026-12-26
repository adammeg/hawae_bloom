import {
  birthQuestion,
  latePeriodQuestion,
  lmpFromTransfer,
  menopauseSuggestion,
  periodDelay,
  pmaResultQuestion,
  predictionsPausedSince,
} from "@/src/lib/life-transitions";
import { defaultCycleSettings } from "@/src/lib/persisted-state";
import type { CycleSettings } from "@/src/state/cycle-context";
import { transitionToMenopause, transitionToPregnancy } from "@/shared/life-stages";

const today = new Date(2026, 11, 20, 9);
const settings = (patch: Partial<CycleSettings>): CycleSettings => ({
  ...defaultCycleSettings(today),
  onboardingComplete: true,
  lastPeriodStart: "2026-11-01",
  periodHistory: ["2026-11-01"],
  cycleLength: 28,
  ...patch,
});
const adult = { minor: false, lifeStages: [] };

describe("periodDelay", () => {
  it("is null before the expected date", () => {
    expect(periodDelay(settings({ lastPeriodStart: "2026-11-25", periodHistory: ["2026-11-25"] }), today)).toBeNull();
  });

  it("counts the days late without wrapping into a new cycle", () => {
    // 1 Nov + 28 days = 29 Nov; 20 Dec is 21 days late, day 50 of the cycle.
    expect(periodDelay(settings({}), today)).toEqual({ expected: "2026-11-29", daysLate: 21, cycleDay: 50 });
  });

  it("uses the learned cycle length", () => {
    const learned = settings({ periodHistory: ["2026-11-01", "2026-09-27", "2026-08-24"], cycleLength: 28 });
    // Average 35 days: expected 6 Dec, 14 days late.
    expect(periodDelay(learned, today)?.daysLate).toBe(14);
  });

  it("says nothing outside cycle mode or without a recorded period", () => {
    expect(periodDelay(settings({ careMode: "pregnancy" }), today)).toBeNull();
    expect(periodDelay(settings({ periodHistory: [] }), today)).toBeNull();
  });
});

describe("latePeriodQuestion", () => {
  it("asks from 7 days late", () => {
    expect(
      latePeriodQuestion(settings({ lastPeriodStart: "2026-11-16", periodHistory: ["2026-11-16"] }), adult, today),
    ).toBeNull();
    expect(latePeriodQuestion(settings({}), adult, today)?.daysLate).toBe(21);
  });

  it("is off by default for a minor, unless she turned it on", () => {
    expect(latePeriodQuestion(settings({}), { minor: true, lifeStages: [] }, today)).toBeNull();
    expect(
      latePeriodQuestion(settings({ latePeriodPrompt: true }), { minor: true, lifeStages: [] }, today),
    ).not.toBeNull();
    expect(latePeriodQuestion(settings({ latePeriodPrompt: false }), adult, today)).toBeNull();
  });

  it("waits after 'not now' and is never asked in the menopause", () => {
    expect(latePeriodQuestion(settings({ latePeriodSnoozedUntil: "2026-12-21" }), adult, today)).toBeNull();
    expect(latePeriodQuestion(settings({ latePeriodSnoozedUntil: "2026-12-20" }), adult, today)).not.toBeNull();
    expect(latePeriodQuestion(settings({}), { minor: false, lifeStages: ["menopause"] }, today)).toBeNull();
  });
});

describe("predictionsPausedSince", () => {
  it("pauses predictions after a pregnancy ends until a period is recorded", () => {
    const ended = settings({ pregnancyEndedAt: "2026-12-01" });
    expect(predictionsPausedSince(ended, today)).toBe("2026-12-01");
    expect(periodDelay(ended, today)).toBeNull();
    expect(predictionsPausedSince({ ...ended, periodHistory: ["2026-12-15", "2026-11-01"] }, today)).toBeNull();
  });

  it("pauses predictions for a year after a birth", () => {
    expect(predictionsPausedSince(settings({ deliveredAt: "2026-10-01", periodHistory: ["2026-01-01"] }), today)).toBe(
      "2026-10-01",
    );
    expect(predictionsPausedSince(settings({ deliveredAt: "2025-10-01" }), today)).toBeNull();
  });
});

describe("lmpFromTransfer", () => {
  it("dates a day-5 transfer as 2 weeks + 5 days at transfer", () => {
    expect(lmpFromTransfer("2026-12-20", 5)).toBe("2026-12-01");
  });

  it("dates an insemination as day 14 of the cycle", () => {
    expect(lmpFromTransfer("2026-12-20", 0)).toBe("2026-12-06");
  });
});

describe("pmaResultQuestion", () => {
  const pma = settings({ careMode: "pma", pmaTimelineEnabled: true, pmaResultDate: "2026-12-20" });
  it("asks once on the result date", () => {
    expect(pmaResultQuestion(pma, today)).toBe(true);
    expect(pmaResultQuestion({ ...pma, pmaResultDate: "2026-12-21" }, today)).toBe(false);
    expect(pmaResultQuestion({ ...pma, pmaResultAnsweredFor: "2026-12-20" }, today)).toBe(false);
    expect(pmaResultQuestion({ ...pma, pmaTimelineEnabled: false }, today)).toBe(false);
  });
});

describe("birthQuestion", () => {
  it("asks from 42 weeks of amenorrhoea", () => {
    const at = (lmp: string) =>
      birthQuestion(settings({ careMode: "pregnancy", pregnancyLastPeriodStart: lmp }), today);
    expect(at("2026-03-01")).toBe(true); // 42 SA + 0
    expect(at("2026-03-02")).toBe(false); // 41 SA + 6
  });
});

describe("menopauseSuggestion", () => {
  const stages = ["perimenopause"] as const;
  it("suggests the menopause after 12 months without a period, never from age", () => {
    expect(menopauseSuggestion(settings({ periodHistory: ["2025-12-20"] }), stages, today)).toBe(true);
    expect(menopauseSuggestion(settings({ periodHistory: ["2025-12-21"] }), stages, today)).toBe(false);
    expect(menopauseSuggestion(settings({ periodHistory: ["2025-01-01"] }), [], today)).toBe(false);
    expect(
      menopauseSuggestion(
        settings({ periodHistory: ["2025-01-01"], menopauseSuggestionDismissed: true }),
        stages,
        today,
      ),
    ).toBe(false);
  });
});

describe("life-stage transitions", () => {
  it("adds pregnancy and swaps perimenopause for menopause", () => {
    expect(transitionToPregnancy(["fertility", "reproductive"])).toEqual(["reproductive", "fertility", "pregnancy"]);
    expect(transitionToMenopause(["perimenopause"])).toEqual(["menopause"]);
  });
});
