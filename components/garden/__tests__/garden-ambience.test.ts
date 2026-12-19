import { AMBIENCES, ambiencePhase } from "../garden-ambience";

const at = (hours: number, minutes = 0) => new Date(2026, 11, 19, hours, minutes);

describe("garden ambience", () => {
  it.each([
    [at(5, 0), "night"],
    [at(5, 30), "dawn"],
    [at(8, 29), "dawn"],
    [at(8, 30), "day"],
    [at(17, 29), "day"],
    [at(17, 30), "dusk"],
    [at(20, 29), "dusk"],
    [at(20, 30), "night"],
    [at(0, 0), "night"],
  ])("%s → %s", (date, phase) => {
    expect(ambiencePhase(date)).toBe(phase);
  });

  it("keeps daytime plain and lights the garden at dusk and at night", () => {
    expect(AMBIENCES.day.motes).toBeNull();
    expect(AMBIENCES.dusk.halo).not.toBeNull();
    expect(AMBIENCES.night.glow).toBeGreaterThan(AMBIENCES.day.glow);
  });
});
