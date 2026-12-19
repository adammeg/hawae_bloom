import type { EducationContent } from "../types";
import { DRAFT_AUTHOR, DRAFT_REVIEW_DUE, GENERAL_CONTENTS } from "./contents-general";
import { LIFE_STAGE_CONTENTS } from "./contents-life-stages";
import { pregnancyGuideContent } from "./pregnancy-weeks";

export { COLLECTIONS, GARDEN_OBJECTS, GARDEN_OBJECTS_BY_SLUG, isRewardable } from "./objects";
export { MISSIONS, MISSIONS_BY_SLUG } from "./missions";
export { REF } from "./references";

export const EDUCATION_CONTENTS: EducationContent[] = [
  ...GENERAL_CONTENTS,
  ...LIFE_STAGE_CONTENTS,
  pregnancyGuideContent({ author: DRAFT_AUTHOR, reviewDueAt: DRAFT_REVIEW_DUE }),
];

export const EDUCATION_CONTENTS_BY_SLUG: ReadonlyMap<string, EducationContent> = new Map(
  EDUCATION_CONTENTS.map((content) => [content.slug, content]),
);

/** Translated education contents (each in medical review). Filled in by translations/*.ts. */
export { TRANSLATED_CONTENTS } from "./translations/all";
