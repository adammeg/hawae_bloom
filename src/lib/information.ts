import { LANGUAGE } from "@/src/i18n/core";
import { isApiConfigured } from "@/src/lib/api-client";
import { getLocalValue, setLocalValue } from "@/src/lib/local-storage";
import { useApiResource } from "@/src/lib/use-api";

export type Announcement = { id: string; title: string; body: string; contentSlug: string | null };
export type ContactDetails = Partial<
  Record<"contactName" | "contactEmail" | "contactPhone" | "contactAddress" | "openingHours" | "website", string>
>;

/** Information written by the practice in the dashboard. Nothing is shown when the server cannot be reached. */
export function useInformation(): { announcements: Announcement[]; contact: ContactDetails } {
  const { data } = useApiResource<{ announcements: Announcement[]; contact: ContactDetails }>(
    isApiConfigured() ? `/v1/information?lang=${LANGUAGE}` : null,
  );
  return data ?? { announcements: [], contact: {} };
}

const HIDDEN_KEY = "hawae-hidden-information-v1";

/** Ids hidden on this phone. */
export async function loadHiddenIds(): Promise<string[]> {
  try {
    const stored: unknown = JSON.parse((await getLocalValue(HIDDEN_KEY)) ?? "[]");
    return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export async function saveHiddenIds(ids: string[]): Promise<void> {
  // The last ones are enough: older information is no longer published.
  await setLocalValue(HIDDEN_KEY, JSON.stringify(ids.slice(-20)));
}
