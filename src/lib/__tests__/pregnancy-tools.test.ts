import { emptyJournals, parseJournals } from "@/src/lib/journals";
import {
  addMovement,
  contractionAlert,
  lastHourSummary,
  toggleContraction,
  CONTRACTION_MAX_MS,
} from "@/src/lib/pregnancy-tools";

const MIN = 60_000;

describe("movement counter", () => {
  it("notes the time of the tenth movement", () => {
    let sessions = addMovement([], 0);
    for (let i = 1; i < 10; i++) sessions = addMovement(sessions, i * MIN);
    expect(sessions).toHaveLength(1);
    expect(sessions[0]).toMatchObject({ count: 10, tenthAt: 9 * MIN });
  });

  it("starts a new session after two hours or once closed", () => {
    expect(addMovement(addMovement([], 0), 121 * MIN)).toHaveLength(2);
    expect(addMovement([{ id: "a", startedAt: 0, count: 2, endedAt: MIN }], 2 * MIN)).toHaveLength(2);
  });
});

describe("contraction timer", () => {
  const series = (count: number, everyMinutes: number) => {
    let list = toggleContraction([], 0);
    list = toggleContraction(list, MIN);
    for (let i = 1; i < count; i++) {
      list = toggleContraction(list, i * everyMinutes * MIN);
      list = toggleContraction(list, i * everyMinutes * MIN + MIN);
    }
    return { list, now: (count - 1) * everyMinutes * MIN + 2 * MIN };
  };

  it("summarises the last hour", () => {
    const { list, now } = series(6, 5);
    expect(lastHourSummary(list, now)).toEqual({ count: 6, averageSeconds: 60, averageIntervalMinutes: 5 });
  });

  it("alerts early before term and for close contractions at term", () => {
    const early = series(4, 12);
    expect(contractionAlert(lastHourSummary(early.list, early.now), 32)).toBe("preterm");
    expect(contractionAlert(lastHourSummary(early.list, early.now), null)).toBe("preterm");
    expect(contractionAlert(lastHourSummary(early.list, early.now), 39)).toBeNull();
    const close = series(6, 5);
    expect(contractionAlert(lastHourSummary(close.list, close.now), 39)).toBe("close");
  });

  it("drops a contraction that was never stopped", () => {
    const list = toggleContraction(toggleContraction([], 0), CONTRACTION_MAX_MS + MIN);
    expect(list).toEqual([{ startedAt: CONTRACTION_MAX_MS + MIN }]);
  });
});

it("still reads journals saved before these tools existed", () => {
  const { movements, contractions, ...old } = emptyJournals();
  expect(parseJournals(JSON.stringify({ schemaVersion: 1, data: old }))).toMatchObject({
    movements,
    contractions,
  });
});
