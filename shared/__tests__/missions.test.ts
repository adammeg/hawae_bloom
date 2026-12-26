import { EDUCATION_CONTENTS, EDUCATION_CONTENTS_BY_SLUG, MISSIONS } from "../catalog";
import {
  DEFAULT_MISSION_CONFIG,
  filterMissions,
  InvalidTransitionError,
  selectMission,
  transition,
  validateCompletion,
  type MissionEngineConfig,
} from "../missions/engine";
import { createRng } from "../random";
import type { EducationContent, EligibilityProfile, LifeStage, Mission, MissionHistoryEntry } from "../types";

const NOW = new Date("2026-12-19T10:00:00.000Z");

/** Published copies of the draft contents, as a reviewer would publish them. */
const PUBLISHED = new Map<string, EducationContent>(
  EDUCATION_CONTENTS.map((content) => [
    content.slug,
    { ...content, status: "published", reviewer: "Dr Test", validatedAt: "2026-12-01" },
  ]),
);

const profile = (patch: Partial<EligibilityProfile> = {}): EligibilityProfile => ({
  lifeStages: [],
  optOutTopics: [],
  preferredCategories: [],
  personalisationConsent: true,
  ...patch,
});

const eligibleSlugs = (
  patch: Partial<EligibilityProfile>,
  history: MissionHistoryEntry[] = [],
  contents = PUBLISHED,
  config?: MissionEngineConfig,
) =>
  filterMissions(MISSIONS, { profile: profile(patch), contents, history, now: NOW, config }).eligible.map(
    (mission) => mission.slug,
  );

const STAGE_CATEGORIES = new Set(["pregnancy", "postpartum", "perimenopause", "menopause"]);

describe("mission catalogue integrity", () => {
  it("links every mission to an existing content", () => {
    for (const mission of MISSIONS) expect(EDUCATION_CONTENTS_BY_SLUG.has(mission.contentSlug)).toBe(true);
  });

  it("has unique slugs", () => {
    expect(new Set(MISSIONS.map((mission) => mission.slug)).size).toBe(MISSIONS.length);
  });

  it("gives every content references, a review date and a non-published status until reviewed", () => {
    for (const content of EDUCATION_CONTENTS) {
      expect(content.references.length).toBeGreaterThan(0);
      expect(Number.isNaN(Date.parse(content.reviewDueAt))).toBe(false);
      expect(content.status).toBe("in_review");
      expect(content.reviewer).toBeUndefined();
    }
  });

  it("requires a followed life stage and consent for every life-stage mission", () => {
    for (const mission of MISSIONS.filter((entry) => STAGE_CATEGORIES.has(entry.category))) {
      expect(mission.eligibility.lifeStagesAny.length).toBeGreaterThan(0);
      expect(mission.eligibility.requiresPersonalisation).toBe(true);
    }
  });

  it("covers every requested life-stage pathway", () => {
    const categories = new Set(MISSIONS.map((mission) => mission.category));
    for (const category of [
      "body_awareness",
      "menstrual_health",
      "emotional_wellness",
      "prevention",
      "lifestyle",
      "reproductive_health",
      "pregnancy",
      "postpartum",
      "perimenopause",
      "menopause",
    ]) {
      expect(categories.has(category as Mission["category"])).toBe(true);
    }
  });
});

describe("medical review gate", () => {
  it("offers nothing while contents are only drafts", () => {
    const drafts = new Map(EDUCATION_CONTENTS.map((content) => [content.slug, content]));
    expect(eligibleSlugs({}, [], drafts)).toEqual([]);
  });

  it("offers drafts only when explicitly allowed (development)", () => {
    const drafts = new Map(EDUCATION_CONTENTS.map((content) => [content.slug, content]));
    expect(
      eligibleSlugs({}, [], drafts, { ...DEFAULT_MISSION_CONFIG, allowUnreviewedContent: true }).length,
    ).toBeGreaterThan(0);
  });

  it("stops offering a mission whose content review is overdue", () => {
    const overdue = new Map(PUBLISHED);
    overdue.set("hydration", { ...PUBLISHED.get("hydration")!, reviewDueAt: "2026-01-01" });
    expect(eligibleSlugs({})).toContain("hydration");
    expect(eligibleSlugs({}, [], overdue)).not.toContain("hydration");
  });

  it("never offers unpublished missions", () => {
    const archived: Mission = { ...MISSIONS[0]!, status: "archived" };
    const result = filterMissions([archived], { profile: profile(), contents: PUBLISHED, history: [], now: NOW });
    expect(result.eligible).toEqual([]);
    expect(result.excluded[0]!.reason).toBe("not_published");
  });
});

describe("eligibility per life stage", () => {
  const byCategory = (slugs: string[], category: string) =>
    MISSIONS.filter((mission) => mission.category === category && slugs.includes(mission.slug));

  it("never offers pregnancy, postpartum or menopause missions to a user who does not follow them", () => {
    const slugs = eligibleSlugs({ lifeStages: ["reproductive"] });
    for (const category of STAGE_CATEGORIES) expect(byCategory(slugs, category)).toEqual([]);
  });

  it.each<[LifeStage, string]>([
    ["pregnancy", "pregnancy"],
    ["postpartum", "postpartum"],
    ["perimenopause", "perimenopause"],
    ["menopause", "menopause"],
  ])("opens the %s pathway", (stage, category) => {
    expect(byCategory(eligibleSlugs({ lifeStages: [stage] }), category).length).toBeGreaterThan(0);
  });

  it("supports overlapping pathways", () => {
    const slugs = eligibleSlugs({ lifeStages: ["postpartum", "fertility"] });
    expect(slugs).toContain("pelvic-floor");
    expect(slugs).toContain("fertility-education");
    expect(slugs).not.toContain("prenatal-exams");
  });

  it("offers only general missions without the personalisation consent", () => {
    const slugs = eligibleSlugs({ lifeStages: ["pregnancy", "menopause"], personalisationConsent: false });
    expect(slugs).toContain("hydration");
    expect(
      MISSIONS.filter((mission) => slugs.includes(mission.slug)).every(
        (mission) => mission.eligibility.lifeStagesAny.length === 0,
      ),
    ).toBe(true);
  });

  it("respects topics the user opted out of", () => {
    const slugs = eligibleSlugs({
      lifeStages: ["pregnancy", "postpartum"],
      optOutTopics: ["pregnancy", "mental_health"],
    });
    expect(slugs).not.toContain("prenatal-exams");
    expect(slugs).not.toContain("baby-blues-ppd");
    expect(slugs).not.toContain("mood-checkin");
    expect(slugs).toContain("pelvic-floor");
  });

  it("applies age ranges only when the user declared one", () => {
    expect(eligibleSlugs({})).toContain("cervical-screening");
    expect(eligibleSlugs({ ageRange: "13-17" })).not.toContain("cervical-screening");
  });

  it("does not infer any stage from the age range", () => {
    expect(byCategory(eligibleSlugs({ ageRange: "55+" }), "menopause")).toEqual([]);
  });
});

describe("cooldowns and repetition", () => {
  const at = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString();

  it("does not offer a completed mission again during its cooldown", () => {
    expect(eligibleSlugs({}, [{ missionSlug: "hydration", state: "COMPLETED", at: at(3) }])).not.toContain("hydration");
    expect(eligibleSlugs({}, [{ missionSlug: "hydration", state: "COMPLETED", at: at(20) }])).toContain("hydration");
  });

  it("skipping has no penalty: the mission simply rests a few days, others stay available", () => {
    const skipped = eligibleSlugs({}, [{ missionSlug: "hydration", state: "SKIPPED", at: at(1) }]);
    expect(skipped).not.toContain("hydration");
    expect(skipped.length).toBe(eligibleSlugs({}).length - 1);
    expect(eligibleSlugs({}, [{ missionSlug: "hydration", state: "SKIPPED", at: at(4) }])).toContain("hydration");
  });

  it("avoids immediate repetition of recent offers", () => {
    expect(eligibleSlugs({}, [{ missionSlug: "relaxation", state: "EXPIRED", at: at(0.5) }])).not.toContain(
      "relaxation",
    );
  });

  it("does not offer a mission already in progress", () => {
    expect(eligibleSlugs({}, [{ missionSlug: "relaxation", state: "ACCEPTED", at: at(0.1) }])).not.toContain(
      "relaxation",
    );
  });
});

describe("random selection", () => {
  const pool = filterMissions(MISSIONS, {
    profile: profile({ lifeStages: ["menopause"] }),
    contents: PUBLISHED,
    history: [],
    now: NOW,
  }).eligible;

  it("is reproducible with a seed", () => {
    expect(selectMission(pool, profile(), createRng(42))?.slug).toBe(
      selectMission(pool, profile(), createRng(42))?.slug,
    );
  });

  it("only ever selects eligible missions", () => {
    const rng = createRng(7);
    const slugs = new Set(pool.map((mission) => mission.slug));
    for (let index = 0; index < 500; index += 1)
      expect(slugs.has(selectMission(pool, profile(), rng)!.slug)).toBe(true);
  });

  it("is random among the eligible pool", () => {
    const rng = createRng(1);
    const drawn = new Set(Array.from({ length: 400 }, () => selectMission(pool, profile(), rng)!.slug));
    expect(drawn.size).toBeGreaterThan(pool.length * 0.8);
  });

  it("favours preferred categories without excluding others", () => {
    const rng = createRng(3);
    const draws = Array.from({ length: 2000 }, () =>
      selectMission(pool, profile({ preferredCategories: ["menopause"] }), rng)!,
    );
    const share = draws.filter((mission) => mission.category === "menopause").length / draws.length;
    const baseShare = pool.filter((mission) => mission.category === "menopause").length / pool.length;
    expect(share).toBeGreaterThan(baseShare);
    expect(draws.some((mission) => mission.category !== "menopause")).toBe(true);
  });

  it("returns nothing when no mission is eligible", () => {
    expect(selectMission([], profile(), createRng(1))).toBeUndefined();
  });
});

describe("mission lifecycle", () => {
  it("follows the allowed transitions", () => {
    expect(transition("AVAILABLE", "offer")).toBe("OFFERED");
    expect(transition("OFFERED", "accept")).toBe("ACCEPTED");
    expect(transition("ACCEPTED", "start")).toBe("IN_PROGRESS");
    expect(transition("IN_PROGRESS", "complete")).toBe("COMPLETED");
    expect(transition("OFFERED", "skip")).toBe("SKIPPED");
    expect(transition("ACCEPTED", "postpone")).toBe("AVAILABLE");
    expect(transition("OFFERED", "expire")).toBe("EXPIRED");
  });

  it("refuses to complete twice or to complete an unaccepted mission", () => {
    expect(() => transition("COMPLETED", "complete")).toThrow(InvalidTransitionError);
    expect(() => transition("OFFERED", "complete")).toThrow(InvalidTransitionError);
    expect(() => transition("SKIPPED", "accept")).toThrow(InvalidTransitionError);
  });
});

describe("completion validation", () => {
  const find = (slug: string) => MISSIONS.find((mission) => mission.slug === slug)!;

  it("checks reading time", () => {
    expect(validateCompletion(find("hydration"), { type: "read", secondsSpent: 10 }).valid).toBe(false);
    expect(validateCompletion(find("hydration"), { type: "read", secondsSpent: 31 }).valid).toBe(true);
  });

  it("checks quiz answers", () => {
    expect(validateCompletion(find("discover-ovulation"), { type: "quiz", answers: { q1: 0, q2: 0 } }).valid).toBe(
      false,
    );
    expect(validateCompletion(find("discover-ovulation"), { type: "quiz", answers: { q1: 1, q2: 0 } }).valid).toBe(
      true,
    );
  });

  it("accepts a self-report without any health value", () => {
    expect(validateCompletion(find("mood-checkin"), { type: "self_report", confirmed: true }).valid).toBe(true);
  });

  it("rejects a proof of the wrong type", () => {
    expect(validateCompletion(find("mood-checkin"), { type: "read", secondsSpent: 999 }).valid).toBe(false);
  });
});
