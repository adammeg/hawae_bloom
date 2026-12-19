import type { EducationContent } from "../types";
import { GENERAL_CONTENTS } from "./contents-general";
import { LIFE_STAGE_CONTENTS } from "./contents-life-stages";

export { COLLECTIONS, GARDEN_OBJECTS, GARDEN_OBJECTS_BY_SLUG, isRewardable } from "./objects";
export { MISSIONS, MISSIONS_BY_SLUG } from "./missions";
export { REF } from "./references";

export const EDUCATION_CONTENTS: EducationContent[] = [...GENERAL_CONTENTS, ...LIFE_STAGE_CONTENTS];

export const EDUCATION_CONTENTS_BY_SLUG: ReadonlyMap<string, EducationContent> = new Map(
  EDUCATION_CONTENTS.map((content) => [content.slug, content]),
);
