import { LANGUAGE } from "@/src/i18n/core";

/**
 * Bloom Academy paths in the interface language. The server returns the
 * version published in that language, otherwise the published French one.
 */
export const academyListPath = () => `/v1/academy?lang=${LANGUAGE}`;
export const academyContentPath = (slug: string) => `/v1/academy/${encodeURIComponent(slug)}?lang=${LANGUAGE}`;
