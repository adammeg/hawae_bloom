import type { Rarity } from "@/shared/types";

/** Rarity names in the interface language. */
export { rarityLabel } from "@/src/i18n/texts/catalog";

/** Text colours with WCAG AA contrast on light backgrounds. */
export const RARITY_COLORS: Record<Rarity, string> = {
  common: "#557070",
  rare: "#1A7F7F",
  epic: "#8A4E9A",
  legendary: "#7D5F17",
};
