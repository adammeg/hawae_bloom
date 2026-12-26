import { loadContentVersions } from "./catalog";
import type { Db } from "./db";
import { audit } from "./services";
import type { EducationContent } from "../../shared/types";

/**
 * Transfer of the medical reviews from one database to another (typically
 * from the reviewer's computer to production).
 *
 * A review only applies to the exact text that was approved: when the target
 * holds a different text for the same version, nothing changes and the
 * difference is reported. Reviews already made in the target are never undone.
 */
export type ReviewsFile = { format: "hawae-bloom-reviews-v1"; exportedAt: string; contents: EducationContent[] };

export async function exportReviews(db: Db): Promise<ReviewsFile> {
  const contents = (await loadContentVersions(db)).filter(
    (content) => content.status === "approved" || content.status === "published",
  );
  return { format: "hawae-bloom-reviews-v1", exportedAt: new Date().toISOString(), contents };
}

/** JSON with sorted keys: jsonb does not keep the order of the keys. */
function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, entry: unknown) =>
    entry && typeof entry === "object" && !Array.isArray(entry)
      ? Object.fromEntries(Object.entries(entry).sort(([a], [b]) => (a < b ? -1 : 1)))
      : entry,
  );
}

/** What the reviewer read and approved, without the review itself. */
function reviewedText(content: EducationContent): string {
  const { title, category, targetPopulation, summary, sections, warningSigns, references, jurisdictions } = content;
  return canonical([
    title,
    category,
    targetPopulation,
    summary,
    sections,
    warningSigns ?? null,
    references,
    jurisdictions,
  ]);
}

export type ImportReport = { applied: string[]; unchanged: string[]; different: string[]; missing: string[] };

export async function importReviews(db: Db, file: ReviewsFile): Promise<ImportReport> {
  if (file?.format !== "hawae-bloom-reviews-v1" || !Array.isArray(file.contents))
    throw new Error("Ce fichier n'est pas un export de validations Hawae Bloom.");
  return db.transaction(async (tx) => {
    const report: ImportReport = { applied: [], unchanged: [], different: [], missing: [] };
    const key = (content: EducationContent) => `${content.slug}@${content.language ?? "fr"}@${content.version}`;
    const target = new Map((await loadContentVersions(tx)).map((content) => [key(content), content]));
    for (const review of file.contents) {
      const id = key(review);
      const current = target.get(id);
      if (review.status !== "approved" && review.status !== "published") continue;
      if (!review.reviewer || !review.validatedAt) throw new Error(`Validation incomplète : ${id}`);
      if (!current) {
        report.missing.push(id);
        continue;
      }
      if (reviewedText(current) !== reviewedText(review)) {
        report.different.push(id);
        continue;
      }
      const pending = current.status === "draft" || current.status === "in_review";
      const toPublish = current.status === "approved" && review.status === "published";
      // A newer version already published in the target stays the current one.
      const superseded = [...target.values()].some(
        (other) =>
          other.slug === current.slug &&
          other.language === current.language &&
          other.version > current.version &&
          other.status === "published",
      );
      if ((!pending && !toPublish) || superseded) {
        report.unchanged.push(id);
        continue;
      }
      const where = [review.slug, review.language ?? "fr", review.version];
      if (review.status === "published")
        await tx.query(
          "UPDATE education_contents SET status = 'archived', updated_at = now() WHERE slug = $1 AND language = $2 AND version <> $3 AND status = 'published'",
          where,
        );
      await tx.query(
        `UPDATE education_contents SET status = $4, reviewer = $5, validated_at = $6::date, review_due_at = $7::date, updated_at = now()
         WHERE slug = $1 AND language = $2 AND version = $3`,
        [...where, review.status, review.reviewer, review.validatedAt, review.reviewDueAt],
      );
      await audit(tx, null, "medical.content.review_imported", id, {
        status: review.status,
        reviewer: review.reviewer,
        validatedAt: review.validatedAt,
      });
      report.applied.push(id);
    }
    return report;
  });
}
