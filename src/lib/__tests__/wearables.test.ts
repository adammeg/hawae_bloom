import { addDays, toIsoDate } from "@/src/lib/dates";
import {
  average,
  lastWeek,
  parseWearableChoice,
  periodsToOffer,
  restingHeartByDay,
  sleepByDay,
  temperatureCurve,
  type PeriodContext,
} from "@/src/lib/wearables";

const at = (day: string, time: string) => new Date(`${day}T${time}:00`);
const TODAY = "2027-01-28";
const ago = (days: number) => toIsoDate(addDays(TODAY, -days));

describe("sleep", () => {
  it("counts a night on the day of waking up, without the time awake", () => {
    expect(
      sleepByDay([
        { start: at("2027-01-27", "23:00"), end: at("2027-01-27", "23:50") },
        { start: at("2027-01-28", "00:10"), end: at("2027-01-28", "06:00") },
      ]),
    ).toEqual([{ day: "2027-01-28", value: 50 + 350 }]);
  });

  it("counts once a night written by both a watch and a ring", () => {
    const night = { start: at("2027-01-27", "23:00"), end: at("2027-01-28", "06:00") };
    const other = { start: at("2027-01-27", "23:30"), end: at("2027-01-28", "06:30") };
    expect(sleepByDay([night, other, night])).toEqual([{ day: "2027-01-28", value: 450 }]);
  });

  it("adds a nap, and the sleep after suhoor, to the same day", () => {
    expect(
      sleepByDay([
        { start: at("2027-02-19", "23:00"), end: at("2027-02-20", "04:00") },
        { start: at("2027-02-20", "06:30"), end: at("2027-02-20", "08:30") },
        { start: at("2027-02-20", "14:00"), end: at("2027-02-20", "14:30") },
      ]),
    ).toEqual([{ day: "2027-02-20", value: 450 }]);
  });

  it("ignores empty or reversed samples", () => {
    expect(sleepByDay([{ start: at(TODAY, "06:00"), end: at(TODAY, "06:00") }])).toEqual([]);
    expect(sleepByDay([{ start: at(TODAY, "07:00"), end: at(TODAY, "06:00") }])).toEqual([]);
  });
});

describe("temperature", () => {
  const nights = (values: number[], relative = false) =>
    values.map((celsius, index) => ({ at: at(ago(index), "06:00"), celsius, relative }));

  it("waits for seven nights", () => {
    expect(temperatureCurve(nights([35, 35, 35, 35, 35, 35]))).toEqual({ nights: [], known: 6 });
  });

  it("shows the difference from her own usual temperature", () => {
    const { nights: curve } = temperatureCurve(nights([35.4, 35.4, 35.1, 35.1, 35.1, 35.1, 35]));
    expect(curve.map(({ value }) => value)).toEqual([-0.1, 0, 0, 0, 0, 0.3, 0.3]);
  });

  it("never mixes degrees with differences", () => {
    const curve = temperatureCurve([
      ...nights([0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1], true),
      ...nights([35, 35, 35]),
    ]);
    expect(curve.known).toBe(8);
    expect(Math.max(...curve.nights.map(({ value }) => value))).toBe(0.1);
  });

  it("ignores impossible values (watch left on a table)", () => {
    expect(temperatureCurve(nights([21, 22, 35, 50])).known).toBe(1);
  });
});

it("averages the resting heart rate of a day and ignores impossible values", () => {
  const beat = (time: string, bpm: number) => ({ at: at(TODAY, time), bpm });
  expect(restingHeartByDay([beat("06:00", 60), beat("20:00", 65), beat("21:00", 0), beat("22:00", 900)])).toEqual([
    { day: TODAY, value: 63 },
  ]);
});

it("keeps days without a measurement empty, never zero", () => {
  const week = lastWeek([{ day: TODAY, value: 400 }], TODAY);
  expect(week).toHaveLength(7);
  expect(week[0]).toEqual({ day: ago(6), value: null });
  expect(average(week)).toBe(400);
  expect(average(lastWeek([], TODAY))).toBeNull();
});

describe("periods noted in another app", () => {
  const context: PeriodContext = {
    careMode: "cycle",
    menopause: false,
    periodHistory: [ago(33)],
    pregnancyOver: null,
    ignored: [],
    today: TODAY,
  };
  const bleeding = [ago(2), ago(3), ago(4), ago(5)];

  it("offers the first day only", () => {
    expect(periodsToOffer(bleeding, context)).toEqual([ago(5)]);
  });

  it("offers nothing already known or declined", () => {
    expect(periodsToOffer(bleeding, { ...context, periodHistory: [ago(6)] })).toEqual([]);
    expect(periodsToOffer(bleeding, { ...context, ignored: [ago(5)] })).toEqual([]);
  });

  it("offers nothing when bleeding has another meaning", () => {
    expect(periodsToOffer(bleeding, { ...context, careMode: "pregnancy" })).toEqual([]);
    expect(periodsToOffer(bleeding, { ...context, careMode: "pma" })).toEqual([]);
    expect(periodsToOffer(bleeding, { ...context, menopause: true })).toEqual([]);
    expect(periodsToOffer(bleeding, { ...context, periodHistory: [ago(400)] })).toEqual([]);
    expect(periodsToOffer(bleeding, { ...context, pregnancyOver: ago(20) })).toEqual([]);
    expect(periodsToOffer(bleeding, { ...context, pregnancyOver: ago(60) })).toEqual([ago(5)]);
  });

  it("does not take the edge of the readable history for a first day", () => {
    expect(periodsToOffer([ago(30), ago(29), ago(28)], { ...context, periodHistory: [] })).toEqual([]);
  });

  it("ignores dates in the future", () => {
    expect(periodsToOffer([ago(-2)], { ...context, periodHistory: [] })).toEqual([]);
  });
});

it("reads the saved choice, and stays disconnected when it is damaged", () => {
  expect(parseWearableChoice(null)).toEqual({ connected: false, ignoredPeriods: [] });
  expect(parseWearableChoice("{")).toEqual({ connected: false, ignoredPeriods: [] });
  expect(parseWearableChoice('{"connected":true,"ignoredPeriods":["2027-01-01",3,"x"]}')).toEqual({
    connected: true,
    ignoredPeriods: ["2027-01-01"],
  });
});
