import type { Rarity } from "@/shared/types";

export const RARITY_LABELS: Record<Rarity, string> = {
  common: "Commun",
  rare: "Rare",
  epic: "Épique",
  legendary: "Légendaire",
};

/** Text colours with WCAG AA contrast on light backgrounds. */
export const RARITY_COLORS: Record<Rarity, string> = {
  common: "#557070",
  rare: "#1A7F7F",
  epic: "#8A4E9A",
  legendary: "#7D5F17",
};
