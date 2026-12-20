import {
  ALL_GARDEN_OBJECTS,
  COLLECTIONS,
  EDUCATION_CONTENTS,
  MISSIONS,
  TRANSLATED_CONTENTS,
} from "../../shared/catalog";
import type { ContentLanguage, EducationContent, GardenObject, Mission, RewardConfig } from "../../shared/types";
import type { Queryable } from "./db";

/**
 * Seeds the catalogue from `shared/catalog`. Never overwrites what an admin or
 * a medical reviewer changed: missions and contents are inserted only if
 * absent; objects and collections are refreshed (decorative data only).
 */
export async function seedCatalog(db: Queryable): Promise<{ missions: number; contents: number; objects: number }> {
  for (const collection of COLLECTIONS) {
    await db.query(
      `INSERT INTO collections (slug, name, description) VALUES ($1, $2, $3)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description`,
      [collection.slug, collection.name, collection.description],
    );
  }
  // Current and retired objects (retired ones stay for the gardens that own them).
  // Rarity, copies and the active flag are left to the admin once inserted.
  for (const object of ALL_GARDEN_OBJECTS) {
    await db.query(
      `INSERT INTO garden_objects (slug, name, description, kind, rarity, zones, growth_stages, grows_into, max_copies, shape, collections, starter, season, active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12, $13, $14)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, shape = EXCLUDED.shape,
         collections = EXCLUDED.collections, starter = EXCLUDED.starter, season = EXCLUDED.season`,
      [
        object.slug,
        object.name,
        object.description,
        object.kind,
        object.rarity,
        object.zones,
        object.growthStages,
        object.growsInto ?? null,
        object.maxCopies,
        JSON.stringify(object.shape),
        object.collections ?? [],
        object.starter ?? false,
        object.season ?? null,
        !object.retired,
      ],
    );
  }
  let contents = 0;
  for (const content of [...EDUCATION_CONTENTS, ...TRANSLATED_CONTENTS]) {
    const inserted = await db.query(
      `INSERT INTO education_contents (slug, language, version, title, category, target_population, summary, sections, warning_signs, references_list, jurisdictions, author, review_due_at, status)
       VALUES ($1, $14, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9::jsonb, $10, $11, $12, $13)
       ON CONFLICT (slug, language, version) DO NOTHING RETURNING slug`,
      [
        content.slug,
        content.version,
        content.title,
        content.category,
        content.targetPopulation,
        content.summary,
        JSON.stringify(content.sections),
        content.warningSigns ? JSON.stringify(content.warningSigns) : null,
        JSON.stringify(content.references),
        content.jurisdictions,
        content.author,
        content.reviewDueAt,
        content.status,
        content.language ?? "fr",
      ],
    );
    contents += inserted.length;
  }
  // A newer catalogue version supersedes older versions still waiting for review (draft, in_review).
  // Approved and published versions are never touched: they stay until a reviewer publishes the new one.
  await db.query(
    `UPDATE education_contents AS old SET status = 'archived', updated_at = now()
     WHERE old.status IN ('draft', 'in_review')
       AND EXISTS (SELECT 1 FROM education_contents AS newer
                   WHERE newer.slug = old.slug AND newer.language = old.language AND newer.version > old.version)`,
  );
  let missions = 0;
  for (const mission of MISSIONS) {
    const inserted = await db.query(
      `INSERT INTO missions (slug, category, title, objective, content_slug, eligibility, cooldown_days, completion, collection_affinity, status)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8::jsonb, $9, $10)
       ON CONFLICT (slug) DO NOTHING RETURNING slug`,
      [
        mission.slug,
        mission.category,
        mission.title,
        mission.objective,
        mission.contentSlug,
        JSON.stringify(mission.eligibility),
        mission.cooldownDays,
        JSON.stringify(mission.completion),
        mission.collectionAffinity ?? null,
        mission.status,
      ],
    );
    missions += inserted.length;
  }
  return { missions, contents, objects: ALL_GARDEN_OBJECTS.length };
}

type ContentRow = {
  slug: string;
  version: number;
  title: string;
  category: EducationContent["category"];
  target_population: string;
  summary: string;
  sections: EducationContent["sections"];
  warning_signs: string[] | null;
  references_list: EducationContent["references"];
  jurisdictions: EducationContent["jurisdictions"];
  author: string;
  reviewer: string | null;
  validated_at: string | null;
  review_due_at: string;
  status: EducationContent["status"];
  language: ContentLanguage;
};

const CONTENT_COLUMNS = `slug, language, version, title, category, target_population, summary, sections, warning_signs, references_list, jurisdictions, author, reviewer,
  validated_at::text AS validated_at, review_due_at::text AS review_due_at, status`;

export function toContent(row: ContentRow): EducationContent {
  return {
    slug: row.slug,
    version: row.version,
    title: row.title,
    category: row.category,
    targetPopulation: row.target_population,
    summary: row.summary,
    sections: row.sections,
    warningSigns: row.warning_signs ?? undefined,
    references: row.references_list,
    jurisdictions: row.jurisdictions,
    author: row.author,
    reviewer: row.reviewer ?? undefined,
    validatedAt: row.validated_at ?? undefined,
    reviewDueAt: row.review_due_at,
    status: row.status,
    language: row.language,
  };
}

/**
 * The content version patients see, per slug: in the requested language when
 * that language has a published version (or when French has none either,
 * in development); otherwise the French reference. Within a language, the
 * latest published version wins; otherwise the latest version.
 */
export async function loadCurrentContents(
  db: Queryable,
  language: ContentLanguage = "fr",
): Promise<Map<string, EducationContent>> {
  const rows = await db.query<ContentRow>(
    `SELECT ${CONTENT_COLUMNS} FROM education_contents WHERE status <> 'archived' AND language = ANY($1)
     ORDER BY slug, version`,
    [language === "fr" ? ["fr"] : ["fr", language]],
  );
  const best = new Map<string, EducationContent>();
  for (const row of rows) {
    const content = toContent(row);
    const key = `${content.slug}|${row.language}`;
    const current = best.get(key);
    // Rows are ordered by version: a later published version always wins; an
    // unpublished version only replaces another unpublished one.
    if (!current || content.status === "published" || current.status !== "published") best.set(key, content);
  }
  const bySlug = new Map<string, EducationContent>();
  for (const [key, content] of best) {
    if (!key.endsWith("|fr")) continue;
    const translated = language === "fr" ? undefined : best.get(`${content.slug}|${language}`);
    const useTranslation = translated && (translated.status === "published" || content.status !== "published");
    bySlug.set(content.slug, useTranslation ? translated : content);
  }
  // A translation without a French reference is shown on its own.
  for (const [key, content] of best)
    if (key.endsWith(`|${language}`) && !bySlug.has(content.slug)) bySlug.set(content.slug, content);
  return bySlug;
}

export async function loadContentVersions(db: Queryable, slug?: string): Promise<EducationContent[]> {
  const rows = await db.query<ContentRow>(
    `SELECT ${CONTENT_COLUMNS} FROM education_contents ${slug ? "WHERE slug = $1" : ""} ORDER BY slug, language, version`,
    slug ? [slug] : [],
  );
  return rows.map(toContent);
}

type MissionRow = {
  slug: string;
  category: Mission["category"];
  title: string;
  objective: string;
  content_slug: string;
  eligibility: Mission["eligibility"];
  cooldown_days: number;
  completion: Mission["completion"];
  collection_affinity: Mission["collectionAffinity"] | null;
  status: Mission["status"];
};

export function toMission(row: MissionRow): Mission {
  return {
    slug: row.slug,
    category: row.category,
    title: row.title,
    objective: row.objective,
    contentSlug: row.content_slug,
    eligibility: row.eligibility,
    cooldownDays: row.cooldown_days,
    completion: row.completion,
    collectionAffinity: row.collection_affinity ?? undefined,
    status: row.status,
  };
}

export async function loadMissions(db: Queryable): Promise<Mission[]> {
  return (
    await db.query<MissionRow>(
      "SELECT slug, category, title, objective, content_slug, eligibility, cooldown_days, completion, collection_affinity, status FROM missions ORDER BY slug",
    )
  ).map(toMission);
}

type ObjectRow = {
  slug: string;
  name: string;
  description: string;
  kind: GardenObject["kind"];
  rarity: GardenObject["rarity"];
  collections: NonNullable<GardenObject["collections"]>;
  starter: boolean;
  season: GardenObject["season"] | null;
  zones: GardenObject["zones"];
  growth_stages: number;
  grows_into: string | null;
  max_copies: number;
  shape: GardenObject["shape"];
  active: boolean;
};

export async function loadObjects(db: Queryable, { activeOnly = true } = {}): Promise<GardenObject[]> {
  const rows = await db.query<ObjectRow>(
    `SELECT * FROM garden_objects ${activeOnly ? "WHERE active" : ""} ORDER BY slug`,
  );
  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    description: row.description,
    kind: row.kind,
    rarity: row.rarity,
    ...(row.collections.length ? { collections: row.collections } : {}),
    ...(row.starter ? { starter: true } : {}),
    ...(row.season ? { season: row.season } : {}),
    ...(row.active ? {} : { retired: true }),
    zones: row.zones,
    growthStages: row.growth_stages,
    growsInto: row.grows_into ?? undefined,
    maxCopies: row.max_copies,
    shape: row.shape,
  }));
}

export async function loadRewardConfig(db: Queryable): Promise<RewardConfig> {
  const rows = await db.query<{ rarity_weights: RewardConfig["rarityWeights"] }>(
    "SELECT rarity_weights FROM reward_config WHERE id = 1",
  );
  return { rarityWeights: rows[0]!.rarity_weights };
}
