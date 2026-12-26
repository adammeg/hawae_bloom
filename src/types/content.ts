export type CareMode = "cycle" | "pregnancy" | "pma";

export type CareTip = {
  id: string;
  mode: CareMode;
  trimester?: 1 | 2 | 3 | "all";
  category: string;
  title: string;
  summary: string;
  body: string;
  icon: "leaf" | "nutrition" | "medical" | "heart";
  featured?: boolean;
  sourceLabel: string;
  sourceUrl: string;
};
