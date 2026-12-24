import type { Rarity } from "@/shared/types";
import { colors } from "@/src/theme/colors";

/** Rarity names in the interface language. */
export { rarityLabel } from "@/src/i18n/texts/catalog";

/** Text colours with WCAG AA contrast on the cards of each theme. */
export const RARITY_COLORS: Record<Rarity, string> = {
  common: colors.common,
  rare: colors.rare,
  epic: colors.epic,
  legendary: colors.legendary,
};
