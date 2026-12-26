import { BOUQUET_BUDS, LADDER_ITEMS, type JasmineStep } from "@/src/data/jasmine-path";
import type { Jasmine } from "@/src/lib/journals";

export const hasMoment = (path: Pick<Jasmine, "moments">, date: string, step: JasmineStep) =>
  path.moments.some((moment) => moment.date === date && moment.step === step);

/** A bud opens for the time taken: one a day and per step, so there is nothing to chase. */
export function addMoment(path: Jasmine, date: string, step: JasmineStep): Jasmine {
  return hasMoment(path, date, step) ? path : { ...path, moments: [...path.moments, { date, step }].slice(-1000) };
}

/** Open buds and number of the current bouquet. A full bouquet stays full until the next moment. */
export function bouquet(count: number): { open: number; number: number } {
  if (count <= 0) return { open: 0, number: 1 };
  return { open: ((count - 1) % BOUQUET_BUDS) + 1, number: Math.floor((count - 1) / BOUQUET_BUDS) + 1 };
}

/** Her situations from the easiest to the most difficult; same level: the order of the list. */
export const ladder = (path: Pick<Jasmine, "levels">) =>
  LADDER_ITEMS.flatMap((item) => (path.levels[item.id] ? [{ ...item, level: path.levels[item.id]! }] : [])).sort(
    (a, b) => a.level - b.level,
  );

export function setLevel(path: Jasmine, item: string, level: number | undefined): Jasmine {
  const levels = { ...path.levels };
  if (level) levels[item] = level;
  else delete levels[item];
  return { ...path, levels };
}

export function addTry(path: Jasmine, entry: Jasmine["tries"][number]): Jasmine {
  return addMoment({ ...path, tries: [entry, ...path.tries].slice(0, 300) }, entry.date, "ladder");
}

/** "It gets easier" only after two calm tries: the app never pushes to the next one. */
export function feelsEasier(path: Pick<Jasmine, "tries">, item: string): boolean {
  const last = path.tries.filter((entry) => entry.item === item).slice(0, 2);
  return last.length === 2 && last.every((entry) => entry.after <= 2);
}
