import { addDays, toIsoDate } from "@/src/lib/dates";
import { WINDOW_DAYS, type WearableSamples, type WearableSource } from "@/src/lib/wearables";

/**
 * Web preview only (phones use wearable-source.ios.ts and .android.ts): no
 * browser gives access to a watch, so invented values are shown, and the
 * screen says so.
 */
export const wearableSource: WearableSource = {
  name: "example",
  availability: async () => "ready",
  connect: async () => true,
  disconnect: async () => undefined,
  async read(now): Promise<WearableSamples> {
    const days = Array.from({ length: WINDOW_DAYS }, (_, index) => addDays(now, -index));
    const at = (day: Date, hours: number, minutes = 0) => {
      const date = new Date(day);
      date.setHours(hours, minutes, 0, 0);
      return date;
    };
    return {
      sleep: days.map((day, index) => ({ start: at(addDays(day, -1), 23, (index * 17) % 50), end: at(day, 6, 30) })),
      temperature: days.map((day, index) => ({
        at: at(day, 6),
        // Two levels, as in many cycles, with a little daily variation.
        celsius: 35.1 + (index < 9 ? 0.32 : 0) + Math.sin(index * 2.3) * 0.08,
        relative: false,
      })),
      restingHeartRate: days.map((day, index) => ({ at: at(day, 7), bpm: 63 + (index < 9 ? 2 : 0) + (index % 3) })),
      steps: days.slice(0, 7).map((day, index) => ({ day: toIsoDate(day), count: 4200 + ((index * 1737) % 4300) })),
      bleedingDays: [22, 21, 20, 19].map((ago) => toIsoDate(addDays(now, -ago))),
    };
  },
};
