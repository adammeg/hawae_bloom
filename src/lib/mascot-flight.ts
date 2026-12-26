/**
 * The flight of the mascot: one closed curve, sampled finely enough to be
 * played by a single animation. A butterfly glides, rises and falls softly and
 * leans into its turns; it never goes in straight lines.
 */
export type Flight = {
  /** Progress, from 0 to 1. */
  input: number[];
  x: number[];
  y: number[];
  /** Lean, in degrees. */
  tilt: string[];
  scale: number[];
};

/** The loop, as shares of the space available: away, down, then back up around the page. */
const LOOP: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.34, 0.07],
  [0.8, 0.2],
  [0.95, 0.46],
  [0.68, 0.7],
  [0.3, 0.86],
  [0.08, 0.66],
  [0.32, 0.42],
  [0.5, 0.24],
  [0.2, 0.09],
];

const STEPS = 90;

/** Point of the closed Catmull-Rom curve through the loop (t from 0 to 1). */
function curve(t: number): [number, number] {
  const count = LOOP.length;
  const position = t * count;
  const index = Math.floor(position);
  const u = position - index;
  const at = (offset: number) => LOOP[(index + offset + count) % count]!;
  const blend = (axis: 0 | 1) => {
    const [a, b, c, d] = [at(-1)[axis], at(0)[axis], at(1)[axis], at(2)[axis]];
    return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  };
  return [blend(0), blend(1)];
}

/** `spanX` is negative when the mascot rests on the right and flies to the left. */
export function mascotFlight(spanX: number, spanY: number): Flight {
  // Same speed all along: the curve is measured first, then cut into equal lengths.
  const fine = Array.from({ length: 721 }, (_, index) => {
    const [x, y] = curve(index / 720);
    return [x * spanX, y * spanY] as const;
  });
  const lengths = [0];
  for (let index = 1; index < fine.length; index += 1) {
    const [a, b] = [fine[index - 1]!, fine[index]!];
    lengths.push(lengths[index - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = lengths[lengths.length - 1]!;
  const input: number[] = [];
  const points: [number, number][] = [];
  let cursor = 0;
  for (let step = 0; step <= STEPS; step += 1) {
    const progress = step / STEPS;
    while (cursor < lengths.length - 2 && lengths[cursor + 1]! < progress * total) cursor += 1;
    const share = (progress * total - lengths[cursor]!) / Math.max(1e-6, lengths[cursor + 1]! - lengths[cursor]!);
    const [a, b] = [fine[cursor]!, fine[cursor + 1]!];
    // Soft waves, fading out near the resting place.
    const calm = Math.sin(Math.PI * progress);
    input.push(progress);
    points.push([
      a[0] + (b[0] - a[0]) * share + Math.sin(progress * Math.PI * 6) * 5 * calm,
      a[1] + (b[1] - a[1]) * share + Math.sin(progress * Math.PI * 11) * 9 * calm,
    ]);
  }
  points[0] = [0, 0];
  points[STEPS] = [0, 0];
  const lean = points.map((_, index) => {
    // Sideways speed over a few steps, so that the lean changes slowly.
    const [before, after] = [points[Math.max(0, index - 5)]!, points[Math.min(STEPS, index + 5)]!];
    const calm = Math.min(1, index / 8, (STEPS - index) / 8);
    return Math.max(-13, Math.min(13, (after[0] - before[0]) * 0.17)) * calm;
  });
  return {
    input,
    x: points.map((point) => point[0]),
    y: points.map((point) => point[1]),
    tilt: lean.map((value) => `${value.toFixed(2)}deg`),
    scale: input.map((progress) => 1 + 0.32 * Math.sin(Math.PI * progress)),
  };
}
