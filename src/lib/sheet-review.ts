import type { EducationContent } from "@/shared/types";
import { academyContentPath } from "@/src/lib/academy";
import { useApiResource } from "@/src/lib/use-api";

type SheetText = Pick<EducationContent, "sections" | "warningSigns">;

/** Same words, whatever the order of the keys (the database does not keep it). */
export function sameSheet(a: SheetText, b: SheetText): boolean {
  const signs = [a.warningSigns ?? [], b.warningSigns ?? []] as const;
  return (
    a.sections.length === b.sections.length &&
    a.sections.every(
      (section, index) => section.heading === b.sections[index]!.heading && section.body === b.sections[index]!.body,
    ) &&
    signs[0].length === signs[1].length &&
    signs[0].every((sign, index) => sign === signs[1][index])
  );
}

/**
 * Who reviewed a text bundled in the app: only when the published sheet says
 * exactly the same thing. Undefined: the screen keeps its "in review" notice.
 */
export function useSheetReviewer(slug: string, text: SheetText): string | undefined {
  const published = useApiResource<{ content: EducationContent }>(academyContentPath(slug)).data?.content;
  return published?.status === "published" && sameSheet(published, text) ? published.reviewer : undefined;
}
