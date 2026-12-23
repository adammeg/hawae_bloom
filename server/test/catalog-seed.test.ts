import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCatalog } from "../src/catalog";
import { createTestApp, type TestApp } from "./helpers";

describe("catalogue seeding and content versions", () => {
  let t: TestApp;
  beforeAll(async () => {
    t = await createTestApp();
  });
  afterAll(() => t.close());

  const statusOf = async (slug: string, version: number) =>
    (
      await t.db.query<{ status: string }>(
        "SELECT status FROM education_contents WHERE slug = $1 AND version = $2 AND language = 'fr'",
        [slug, version],
      )
    )[0]?.status;

  it("archives a pending older version once a newer catalogue version exists, never a published one", async () => {
    // Version 6 of "prenatal-exams" is in the catalogue: simulate an old v2 still in review, and a published v1 elsewhere.
    await t.db.query(
      `INSERT INTO education_contents (slug, version, title, category, target_population, summary, sections, references_list, jurisdictions, author, review_due_at, status)
       SELECT slug, 2, title, category, target_population, summary, sections, references_list, jurisdictions, author, review_due_at, $2
       FROM education_contents WHERE slug = $1 AND version = 6 AND language = 'fr'`,
      ["prenatal-exams", "in_review"],
    );
    await t.db.query(
      `INSERT INTO education_contents (slug, version, title, category, target_population, summary, sections, references_list, jurisdictions, author, review_due_at, status, reviewer, validated_at)
       SELECT slug, 1, title, category, target_population, summary, sections, references_list, jurisdictions, author, review_due_at, 'published', 'Dr Test', current_date
       FROM education_contents WHERE slug = $1 AND version = 2 AND language = 'fr'`,
      ["cervical-screening"],
    );

    await seedCatalog(t.db);

    expect(await statusOf("prenatal-exams", 2)).toBe("archived");
    expect(await statusOf("prenatal-exams", 6)).toBe("in_review");
    expect(await statusOf("cervical-screening", 1)).toBe("published");
    expect(await statusOf("cervical-screening", 2)).toBe("in_review");
  });
});
