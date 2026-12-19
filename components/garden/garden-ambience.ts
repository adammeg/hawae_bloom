/**
 * Fairy-tale ambience that follows the patient's real time of day:
 * pastel dawn with mist, plain daylight, golden dusk with fireflies, starry
 * night with glowing lanterns. Pure data, so it can be tested and shared by
 * the web and native canvases.
 */
export type AmbiencePhase = "dawn" | "day" | "dusk" | "night";

export type Ambience = {
  phase: AmbiencePhase;
  /** Name shown to the patient. */
  label: string;
  /** Sky gradient, top to bottom (scene background). */
  sky: [string, string, string];
  fog: { color: string; near: number; far: number } | null;
  ambient: { color: string; intensity: number };
  sun: { color: string; intensity: number; position: [number, number, number] };
  hemisphere: { sky: string; ground: string; intensity: number };
  /** Floating lights: fireflies at dusk, sparkles at night. */
  motes: { count: number; color: string; size: number } | null;
  /** Soft halo around rare objects and lanterns. */
  halo: { color: string; opacity: number } | null;
  /** Multiplier for lantern glow. */
  glow: number;
};

export function ambiencePhase(date: Date): AmbiencePhase {
  const hour = date.getHours() + date.getMinutes() / 60;
  if (hour >= 5.5 && hour < 8.5) return "dawn";
  if (hour >= 8.5 && hour < 17.5) return "day";
  if (hour >= 17.5 && hour < 20.5) return "dusk";
  return "night";
}

export const AMBIENCES: Record<AmbiencePhase, Ambience> = {
  dawn: {
    phase: "dawn",
    label: "Aube pastel",
    sky: ["#F6D9E3", "#F9E7DA", "#EEF3EC"],
    fog: { color: "#F7E6EA", near: 22, far: 46 },
    ambient: { color: "#FFF1F4", intensity: 0.8 },
    sun: { color: "#FFD9C7", intensity: 0.85, position: [-8, 6, 6] },
    hemisphere: { sky: "#FBE4EC", ground: "#9DBA9A", intensity: 0.45 },
    motes: { count: 14, color: "#FFFFFF", size: 0.18 },
    halo: null,
    glow: 0.6,
  },
  day: {
    phase: "day",
    label: "Plein jour",
    sky: ["#F7F5F0", "#F7F5F0", "#F7F5F0"],
    fog: null,
    ambient: { color: "#FFF8F0", intensity: 0.75 },
    sun: { color: "#FFFFFF", intensity: 1.1, position: [6, 12, 4] },
    hemisphere: { sky: "#FAF1F3", ground: "#7FA88A", intensity: 0.35 },
    motes: null,
    halo: null,
    glow: 0.5,
  },
  dusk: {
    phase: "dusk",
    label: "Crépuscule doré",
    sky: ["#E9B3C4", "#F4C79A", "#F8E3C8"],
    fog: { color: "#F2CDB8", near: 24, far: 50 },
    ambient: { color: "#FFE2C4", intensity: 0.65 },
    sun: { color: "#FFB97A", intensity: 1.0, position: [10, 5, -4] },
    hemisphere: { sky: "#F6C2A8", ground: "#7C8F78", intensity: 0.4 },
    motes: { count: 26, color: "#FFE58A", size: 0.22 },
    halo: { color: "#FFE3A3", opacity: 0.55 },
    glow: 1.2,
  },
  night: {
    phase: "night",
    label: "Nuit étoilée",
    sky: ["#1C2B4A", "#2B3F66", "#3A5584"],
    fog: { color: "#26385C", near: 26, far: 55 },
    ambient: { color: "#9FB4E0", intensity: 0.42 },
    sun: { color: "#C9D6FF", intensity: 0.45, position: [-6, 10, -6] },
    hemisphere: { sky: "#3A5584", ground: "#1E2A3A", intensity: 0.35 },
    motes: { count: 34, color: "#BFE3FF", size: 0.18 },
    halo: { color: "#FFE9B0", opacity: 0.75 },
    glow: 2,
  },
};

export function ambienceAt(date: Date): Ambience {
  return AMBIENCES[ambiencePhase(date)];
}
