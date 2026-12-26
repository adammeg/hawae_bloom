import { addDays, toIsoDate } from "@/src/lib/dates";
import { WINDOW_DAYS, type WearableSamples, type WearableSource } from "@/src/lib/wearables";

type HealthKit = typeof import("@kingstinct/react-native-healthkit");

const SLEEP = "HKCategoryTypeIdentifierSleepAnalysis";
const FLOW = "HKCategoryTypeIdentifierMenstrualFlow";
const TEMPERATURE = "HKQuantityTypeIdentifierAppleSleepingWristTemperature";
const RESTING_HEART = "HKQuantityTypeIdentifierRestingHeartRate";
const STEPS = "HKQuantityTypeIdentifierStepCount";

/** HKCategoryValueSleepAnalysis: asleep (unspecified), core, deep, REM. 0 is in bed, 2 is awake. */
const ASLEEP = new Set<number>([1, 3, 4, 5]);
/** HKCategoryValueMenstrualFlow: "none" is a day noted without bleeding. */
const NO_FLOW = 5;

/** Loaded on demand: the app must start even if this part fails. */
function library(): HealthKit {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require("@kingstinct/react-native-healthkit") as HealthKit;
}

/** A type that cannot be read leaves the others readable. */
const orNone = <T>(promise: Promise<readonly T[]>) => promise.catch((): readonly T[] => []);

/** Apple Health: Apple Watch, Oura, Withings… whatever writes into it. Read only. */
export const wearableSource: WearableSource = {
  name: "apple",
  async availability() {
    try {
      return library().isHealthDataAvailable() ? "ready" : "unsupported";
    } catch {
      return "unsupported";
    }
  },
  // Apple never tells an app that reading was refused: it just receives nothing.
  connect: () => library().requestAuthorization({ toRead: [SLEEP, FLOW, TEMPERATURE, RESTING_HEART, STEPS] }),
  async read(now): Promise<WearableSamples> {
    const health = library();
    const options = {
      limit: 0,
      ascending: false,
      filter: { date: { startDate: addDays(now, -WINDOW_DAYS), endDate: now } },
    };
    const [sleep, flow, temperature, restingHeartRate, steps] = await Promise.all([
      orNone(health.queryCategorySamples(SLEEP, options)),
      orNone(health.queryCategorySamples(FLOW, options)),
      orNone(health.queryQuantitySamples(TEMPERATURE, { ...options, unit: "degC" })),
      orNone(health.queryQuantitySamples(RESTING_HEART, { ...options, unit: "count/min" })),
      Promise.all(
        Array.from({ length: 7 }, async (_, index) => {
          const startDate = addDays(now, -index);
          startDate.setHours(0, 0, 0, 0);
          const endDate = index === 0 ? now : addDays(startDate, 1);
          // Summed by Apple Health, which removes what phone and watch counted twice.
          const total = await health
            .queryStatisticsForQuantity(STEPS, ["cumulativeSum"], {
              unit: "count",
              filter: { date: { startDate, endDate, strictStartDate: true } },
            })
            .catch(() => null);
          return { day: toIsoDate(startDate), count: Math.round(total?.sumQuantity?.quantity ?? 0) };
        }),
      ),
    ]);
    return {
      sleep: sleep
        .filter(({ value }) => ASLEEP.has(value))
        .map(({ startDate, endDate }) => ({ start: new Date(startDate), end: new Date(endDate) })),
      temperature: temperature.map(({ endDate, quantity }) => ({
        at: new Date(endDate),
        celsius: quantity,
        relative: false,
      })),
      restingHeartRate: restingHeartRate.map(({ startDate, quantity }) => ({ at: new Date(startDate), bpm: quantity })),
      steps: steps.filter(({ count }) => count > 0),
      bleedingDays: flow
        .filter(({ value }) => Number(value) !== NO_FLOW)
        .map(({ startDate }) => toIsoDate(new Date(startDate))),
    };
  },
  // An app cannot take back its own access to Apple Health: the screen says where to do it.
  disconnect: async () => undefined,
};
