import { wearableSource as android } from "@/src/lib/wearable-source.android";
import { wearableSource as ios } from "@/src/lib/wearable-source.ios";
import { sleepByDay } from "@/src/lib/wearables";

const NOW = new Date("2027-01-28T10:00:00");
const iso = (value: string) => new Date(value).toISOString();

const mockHealthConnect = {
  HealthConnectFeature: { SKIN_TEMPERATURE: 2 },
  getSdkStatus: jest.fn(),
  initialize: jest.fn(async () => true),
  getFeatureStatus: jest.fn(async () => 2),
  requestPermission: jest.fn(async (permissions: unknown[]) => permissions),
  readRecords: jest.fn(),
  aggregateRecord: jest.fn(async () => ({ COUNT_TOTAL: 5000 })),
  revokeAllPermissions: jest.fn(async () => true),
  openHealthConnectSettings: jest.fn(),
};
jest.mock("react-native-health-connect", () => mockHealthConnect);

const mockHealthKit = {
  isHealthDataAvailable: jest.fn(() => true),
  requestAuthorization: jest.fn(async () => true),
  queryCategorySamples: jest.fn(),
  queryQuantitySamples: jest.fn(),
  queryStatisticsForQuantity: jest.fn(async () => ({ sources: [], sumQuantity: { unit: "count", quantity: 5000.4 } })),
};
jest.mock("@kingstinct/react-native-healthkit", () => mockHealthKit);

describe("Health Connect", () => {
  it("tells a missing Health Connect from an old phone", async () => {
    mockHealthConnect.getSdkStatus.mockResolvedValueOnce(3).mockResolvedValueOnce(2).mockResolvedValueOnce(1);
    expect(await android.availability()).toBe("ready");
    expect(await android.availability()).toBe("install");
    expect(await android.availability()).toBe("unsupported");
    mockHealthConnect.getSdkStatus.mockRejectedValueOnce(new Error("not linked"));
    expect(await android.availability()).toBe("unsupported");
  });

  it("asks to read five kinds of data and to write none", async () => {
    expect(await android.connect()).toBe(true);
    const asked = mockHealthConnect.requestPermission.mock.calls[0]![0] as { accessType: string; recordType: string }[];
    expect(asked.map(({ recordType }) => recordType)).toEqual([
      "SleepSession",
      "SkinTemperature",
      "RestingHeartRate",
      "Steps",
      "MenstruationPeriod",
    ]);
    expect(asked.every(({ accessType }) => accessType === "read")).toBe(true);
    mockHealthConnect.requestPermission.mockResolvedValueOnce([]);
    expect(await android.connect()).toBe(false);
  });

  it("reads each kind, and keeps the others when one is refused", async () => {
    const records: Record<string, unknown[]> = {
      SleepSession: [
        {
          startTime: iso("2027-01-27T23:00"),
          endTime: iso("2027-01-28T07:00"),
          stages: [
            { startTime: iso("2027-01-27T23:00"), endTime: iso("2027-01-28T03:00"), stage: 4 },
            { startTime: iso("2027-01-28T03:00"), endTime: iso("2027-01-28T04:00"), stage: 1 },
            { startTime: iso("2027-01-28T04:00"), endTime: iso("2027-01-28T07:00"), stage: 6 },
          ],
        },
        { startTime: iso("2027-01-26T23:00"), endTime: iso("2027-01-27T06:00"), stages: [] },
      ],
      SkinTemperature: [
        {
          endTime: iso("2027-01-28T07:00"),
          baseline: { inCelsius: 34 },
          deltas: [{ delta: { inCelsius: 0.2 } }, { delta: { inCelsius: 0.4 } }],
        },
        { endTime: iso("2027-01-27T07:00"), deltas: [{ delta: { inCelsius: -0.1 } }] },
        { endTime: iso("2027-01-26T07:00"), deltas: [] },
      ],
      MenstruationPeriod: [{ startTime: iso("2027-01-20T08:00"), endTime: iso("2027-01-24T08:00") }],
      MenstruationFlow: [{ time: iso("2027-01-21T08:00"), flow: 2 }],
    };
    mockHealthConnect.readRecords.mockImplementation(async (type: string) => {
      if (!records[type]) throw new Error("SecurityException");
      return { records: records[type] };
    });
    const samples = await android.read(NOW);
    expect(sleepByDay(samples.sleep)).toEqual([
      { day: "2027-01-27", value: 420 },
      { day: "2027-01-28", value: 420 },
    ]);
    expect(samples.temperature.map(({ celsius, relative }) => [Number(celsius.toFixed(2)), relative])).toEqual([
      [34.3, false],
      [-0.1, true],
    ]);
    expect(samples.restingHeartRate).toEqual([]);
    expect(samples.steps).toHaveLength(7);
    expect(samples.steps[0]).toEqual({ day: "2027-01-28", count: 5000 });
    expect(samples.bleedingDays).toEqual(["2027-01-20", "2027-01-21"]);
  });

  it("takes the access back", async () => {
    await android.disconnect();
    expect(mockHealthConnect.revokeAllPermissions).toHaveBeenCalled();
  });
});

describe("Apple Health", () => {
  it("asks to read only", async () => {
    expect(await ios.availability()).toBe("ready");
    expect(await ios.connect()).toBe(true);
    const [request] = mockHealthKit.requestAuthorization.mock.calls[0] as unknown as [Record<string, string[]>];
    expect(Object.keys(request)).toEqual(["toRead"]);
    expect(request.toRead).toHaveLength(5);
  });

  it("leaves out time in bed, time awake and days without bleeding", async () => {
    const sample = (value: number, startDate: string, endDate: string) => ({
      value,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });
    mockHealthKit.queryCategorySamples.mockImplementation(async (type: string) =>
      type.includes("Sleep")
        ? [
            sample(0, "2027-01-27T22:00", "2027-01-28T08:00"),
            sample(3, "2027-01-27T23:00", "2027-01-28T03:00"),
            sample(2, "2027-01-28T03:00", "2027-01-28T04:00"),
            sample(5, "2027-01-28T04:00", "2027-01-28T07:00"),
          ]
        : [sample(2, "2027-01-20T08:00", "2027-01-20T09:00"), sample(5, "2027-01-25T08:00", "2027-01-25T09:00")],
    );
    mockHealthKit.queryQuantitySamples.mockImplementation(async (type: string) => {
      if (type.includes("Heart")) throw new Error("refused");
      return [{ quantity: 35.2, startDate: new Date("2027-01-27T23:00"), endDate: new Date("2027-01-28T07:00") }];
    });
    const samples = await ios.read(NOW);
    expect(sleepByDay(samples.sleep)).toEqual([{ day: "2027-01-28", value: 420 }]);
    expect(samples.temperature).toEqual([{ at: new Date("2027-01-28T07:00"), celsius: 35.2, relative: false }]);
    expect(samples.restingHeartRate).toEqual([]);
    expect(samples.bleedingDays).toEqual(["2027-01-20"]);
    expect(samples.steps[0]).toEqual({ day: "2027-01-28", count: 5000 });
  });
});
