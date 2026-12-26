import { Linking } from "react-native";
import { addDays, toIsoDate } from "@/src/lib/dates";
import { WINDOW_DAYS, type WearableSamples, type WearableSource } from "@/src/lib/wearables";

type HealthConnect = typeof import("react-native-health-connect");

const TYPES = ["SleepSession", "SkinTemperature", "RestingHeartRate", "Steps", "MenstruationPeriod"] as const;
const PERMISSIONS = TYPES.map((recordType) => ({ accessType: "read" as const, recordType }));
/** SleepSessionRecord: sleeping, light, deep, REM. The others are awake or out of bed. */
const ASLEEP_STAGES = new Set([2, 4, 5, 6]);
const PROVIDER = "com.google.android.apps.healthdata";

/** Loaded on demand: the app must start even if this part fails. */
function library(): HealthConnect {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require("react-native-health-connect") as HealthConnect;
}

const time = (value: string) => new Date(value);
/** A type refused by the patient, or missing on this phone, leaves the others readable. */
const orNone = <T>(promise: Promise<T[]>) => promise.catch((): T[] => []);

/** Health Connect: Wear OS, Samsung, Pixel, Fitbit, Oura… whatever writes into it. Read only. */
export const wearableSource: WearableSource = {
  name: "android",
  async availability() {
    try {
      const status = await library().getSdkStatus();
      return status === 3 ? "ready" : status === 2 ? "install" : "unsupported";
    } catch {
      return "unsupported";
    }
  },
  async connect() {
    const health = library();
    await health.initialize();
    const skin = await health.getFeatureStatus(health.HealthConnectFeature.SKIN_TEMPERATURE).catch(() => 1);
    const granted = await health.requestPermission(
      PERMISSIONS.filter(({ recordType }) => recordType !== "SkinTemperature" || skin === 2),
    );
    return granted.length > 0;
  },
  async read(now): Promise<WearableSamples> {
    const health = library();
    await health.initialize();
    const timeRangeFilter = {
      operator: "between" as const,
      startTime: addDays(now, -WINDOW_DAYS).toISOString(),
      endTime: now.toISOString(),
    };
    const options = { timeRangeFilter, ascendingOrder: false, pageSize: 1000 };
    const [sleep, temperature, restingHeartRate, periods, flows, steps] = await Promise.all([
      orNone(health.readRecords("SleepSession", options).then(({ records }) => records)),
      orNone(health.readRecords("SkinTemperature", options).then(({ records }) => records)),
      orNone(health.readRecords("RestingHeartRate", options).then(({ records }) => records)),
      orNone(health.readRecords("MenstruationPeriod", options).then(({ records }) => records)),
      orNone(health.readRecords("MenstruationFlow", options).then(({ records }) => records)),
      Promise.all(
        Array.from({ length: 7 }, async (_, index) => {
          const start = addDays(now, -index);
          start.setHours(0, 0, 0, 0);
          const end = index === 0 ? now : addDays(start, 1);
          // Aggregated by Health Connect, which removes what phone and watch counted twice.
          const total = await health
            .aggregateRecord({
              recordType: "Steps",
              timeRangeFilter: { operator: "between", startTime: start.toISOString(), endTime: end.toISOString() },
            })
            .catch(() => null);
          return { day: toIsoDate(start), count: total?.COUNT_TOTAL ?? 0 };
        }),
      ),
    ]);
    return {
      sleep: sleep.flatMap((session) => {
        const stages = session.stages?.filter(({ stage }) => stage !== 0) ?? [];
        return (stages.length ? stages.filter(({ stage }) => ASLEEP_STAGES.has(stage)) : [session]).map((part) => ({
          start: time(part.startTime),
          end: time(part.endTime),
        }));
      }),
      temperature: temperature.flatMap(({ baseline, deltas, endTime }) => {
        if (!deltas?.length) return [];
        const change = deltas.reduce((sum, { delta }) => sum + delta.inCelsius, 0) / deltas.length;
        const usual = baseline?.inCelsius;
        // Some devices write no baseline: the value is then already a difference.
        return [
          usual
            ? { at: time(endTime), celsius: usual + change, relative: false }
            : { at: time(endTime), celsius: change, relative: true },
        ];
      }),
      restingHeartRate: restingHeartRate.map(({ time: at, beatsPerMinute }) => ({ at: time(at), bpm: beatsPerMinute })),
      steps: steps.filter(({ count }) => count > 0),
      bleedingDays: [
        // The library types this record as a single moment; Health Connect gives a start and an end.
        ...periods.map((period) => (period as unknown as { startTime: string }).startTime),
        ...flows.map((flow) => flow.time),
      ].map((value) => toIsoDate(time(value))),
    };
  },
  openSettings: () => library().openHealthConnectSettings(),
  install: () =>
    void Linking.openURL(`market://details?id=${PROVIDER}`).catch(() =>
      Linking.openURL(`https://play.google.com/store/apps/details?id=${PROVIDER}`),
    ),
  async disconnect() {
    const health = library();
    await health.initialize();
    await health.revokeAllPermissions();
  },
};
