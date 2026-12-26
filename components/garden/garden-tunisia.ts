import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  LatheGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import type { ObjectShape } from "@/shared/types";
import { blade, Builder, cluster, darken, lighten, PALETTE, ring, type V3 } from "./garden-kit";

/**
 * Hawae Bloom's own additions to the "Secret Garden" catalogue: the mascot in
 * 3D, animals of Tunisia, and objects from Sidi Bou Saïd and Nabeul.
 * Characters look towards the default camera (45°).
 */
const GOLD = "#D9B24C";
const BLUE = "#4C95DA";
const DARK = "#2C2533";

const ball = (b: Builder, radius: number, color: string, at: V3, scale: V3 = [1, 1, 1], rot: V3 = [0, 0, 0]) =>
  b.add(new SphereGeometry(radius, b.seg(7, 12), b.seg(5, 8)), color, at, rot, scale);

/** Small round detail (eyes, spots, buds). */
const dot = (b: Builder, radius: number, color: string, at: V3, scale: V3 = [1, 1, 1]) =>
  b.add(new SphereGeometry(radius, b.seg(4, 7), b.seg(3, 5)), color, at, [0, 0, 0], scale);

/** Turned shape (jars, teapot, vase) from [radius, height] points. */
const turned = (b: Builder, points: [number, number][], color: string, at: V3 = [0, 0, 0]) =>
  b.add(
    new LatheGeometry(
      points.map(([r, y]) => new Vector2(r, y)),
      b.seg(9, 18),
    ),
    color,
    at,
  );

/** Big soft eyes with a light in them. */
function eyes(b: Builder, spread: number, y: number, z: number, size: number, color = DARK) {
  for (const side of [-1, 1]) {
    dot(b, size, color, [side * spread, y, z], [0.9, 1.1, 0.55]);
    dot(b, size * 0.34, "#FFFFFF", [side * spread - size * 0.25, y + size * 0.42, z + size * 0.5]);
  }
}

const towardsCamera = (b: Builder, draw: () => void) => b.frame([0, 0, 0], [0, Math.PI / 4, 0], draw);

// ---------------------------------------------------------------- Animals

export function tunisianAnimal(b: Builder, shape: Extract<ObjectShape, { type: "animal" }>): boolean {
  switch (shape.species) {
    case "fairy":
      towardsCamera(b, () => fairy(b, shape.color));
      return true;
    case "fennec":
      towardsCamera(b, () => fennec(b, shape.color));
      return true;
    case "flamingo":
      towardsCamera(b, () => flamingo(b, shape.color));
      return true;
    case "tortoise":
      towardsCamera(b, () => tortoise(b, shape.color));
      return true;
    case "cat":
      towardsCamera(b, () => cat(b, shape.color));
      return true;
    default:
      return false;
  }
}

/** The mascot: cream fur, pink-violet upper wings, green lower wings, heart antennae, a flower in its hands. */
function fairy(b: Builder, fur: string) {
  // It floats above a small bed of flowers.
  for (const [x, z, color] of [
    [-0.12, 0.05, "#F4B6C8"],
    [0.1, 0.1, "#FFFFFF"],
  ] as const) {
    b.frame([x, 0, z], [0, 0, 0], () => {
      b.add(new CylinderGeometry(0.006, 0.006, 0.06, 4), PALETTE.stem, [0, 0.03, 0]);
      ring(b, 5, { length: 0.028, width: 0.02, color, y: 0.06, lift: 0.3 });
      dot(b, 0.014, GOLD, [0, 0.066, 0]);
    });
  }
  b.frame([0, 0.3, 0], [0, 0, 0], () => {
    for (const side of [-1, 1]) {
      // Upper wing: pink, violet towards the body, pale spots.
      b.frame([side * 0.06, 0.13, -0.05], [0, side * 0.3, side * 0.42], () => {
        ball(b, 1, "#F29DB8", [side * 0.2, 0.06, 0], [0.19, 0.145, 0.016]);
        ball(b, 1, "#B79CE6", [side * 0.12, 0.03, 0.007], [0.12, 0.095, 0.016]);
        for (const [x, y, r] of [
          [0.29, 0.1, 0.026],
          [0.22, 0.15, 0.021],
          [0.33, 0.04, 0.018],
        ] as const)
          dot(b, r, "#FBE3EA", [side * x, y, 0.014], [1, 1, 0.35]);
      });
      // Lower wing: green.
      b.frame([side * 0.06, 0.02, -0.05], [0, side * 0.25, side * -0.35], () => {
        ball(b, 1, "#74CDAE", [side * 0.15, 0, 0], [0.14, 0.088, 0.015]);
        ball(b, 1, "#ABE6D3", [side * 0.1, 0.005, 0.006], [0.08, 0.055, 0.015]);
        dot(b, 0.017, "#E3F6EE", [side * 0.23, 0.01, 0.012], [1, 1, 0.35]);
      });
      // Feet, arms, cheeks, antennae ending in golden hearts.
      ball(b, 0.034, fur, [side * 0.04, -0.1, 0.03], [1, 1.1, 1.1]);
      ball(b, 0.032, lighten(fur, 0.2), [side * 0.05, 0.035, 0.095]);
      dot(b, 0.026, "#F3A9AE", [side * 0.118, 0.158, 0.118], [1, 0.7, 0.5]);
      b.frame([side * 0.045, 0.325, 0.02], [0, 0, side * -0.4], () => {
        b.add(new CylinderGeometry(0.005, 0.007, 0.12, 5), "#7A5560", [0, 0.05, 0]);
        for (const lobe of [-1, 1]) dot(b, 0.018, GOLD, [lobe * 0.012, 0.123, 0], [1, 1, 0.7]);
        b.add(new ConeGeometry(0.026, 0.034, 6), GOLD, [0, 0.105, 0], [Math.PI, 0, 0], [1, 1, 0.6]);
      });
    }
    ball(b, 0.085, fur, [0, -0.015, 0.01], [1, 1.15, 0.95]);
    ball(b, 0.09, lighten(fur, 0.25), [0, -0.02, 0.025], [0.75, 0.9, 0.85]);
    ball(b, 0.165, fur, [0, 0.205, 0.01], [1.08, 0.94, 0.92]);
    eyes(b, 0.066, 0.205, 0.142, 0.045);
    b.add(new TorusGeometry(0.016, 0.004, 4, 8, Math.PI), "#8A4B55", [0, 0.153, 0.158], [0, 0, Math.PI]);
    // The flower in its hair and the one it holds.
    for (const [at, size] of [
      [[0.085, 0.315, 0.07], 1],
      [[0, 0.05, 0.13], 0.8],
    ] as const)
      b.frame([...at] as V3, [1.1, 0, -0.2], () => {
        ring(b, 5, { length: 0.027 * size, width: 0.021 * size, color: "#EE8FAE", y: 0, lift: 0.15 });
        dot(b, 0.015 * size, "#F6D368", [0, 0.008, 0]);
        blade(b, 0.03 * size, 0.013 * size, 0.004, PALETTE.leaf, [0.02 * size, -0.006, 0], 2.1, 0.1);
      });
  });
}

function fennec(b: Builder, fur: string) {
  const cream = lighten(fur, 0.6);
  // Sitting on warm sand.
  ball(b, 0.27, "#EBD3A2", [0, 0, 0], [1, 0.12, 1]);
  ball(b, 0.12, fur, [0, 0.14, -0.02], [1, 1.15, 1.05]);
  ball(b, 0.085, cream, [0, 0.13, 0.06], [0.8, 1.15, 0.7]);
  for (const side of [-1, 1]) {
    ball(b, 0.06, fur, [side * 0.085, 0.08, 0.01], [0.8, 1, 1.3]);
    b.add(new CylinderGeometry(0.022, 0.026, 0.15, 7), cream, [side * 0.045, 0.1, 0.1]);
    ball(b, 0.028, cream, [side * 0.045, 0.035, 0.115], [1, 0.7, 1.2]);
    // Very large ears.
    b.frame([side * 0.075, 0.38, 0.05], [0, side * 0.25, side * -0.42], () => {
      ball(b, 1, fur, [0, 0.09, 0], [0.052, 0.13, 0.02]);
      ball(b, 1, "#F3C2B4", [0, 0.085, 0.011], [0.034, 0.1, 0.016]);
    });
  }
  ball(b, 0.1, fur, [0, 0.31, 0.07], [1.05, 0.92, 0.95]);
  ball(b, 0.06, cream, [0, 0.285, 0.13], [1.1, 0.75, 0.9]);
  b.add(new ConeGeometry(0.03, 0.07, 7), cream, [0, 0.285, 0.2], [Math.PI / 2, 0, 0]);
  dot(b, 0.014, DARK, [0, 0.29, 0.235]);
  eyes(b, 0.047, 0.325, 0.155, 0.019);
  // Bushy tail wrapped on the side.
  for (let index = 0; index < 5; index += 1) {
    const angle = -2.4 + index * 0.42;
    ball(b, 0.055 + (index === 2 ? 0.012 : 0), index === 4 ? darken(fur, 0.55) : fur, [
      Math.cos(angle) * -0.17,
      0.06,
      Math.sin(angle) * 0.17,
    ]);
  }
}

function flamingo(b: Builder, pink: string) {
  // Standing on one leg in a shallow pool.
  b.add(new CylinderGeometry(0.24, 0.25, 0.02, b.seg(10, 20)), PALETTE.water, [0, 0.01, 0]);
  b.add(new TorusGeometry(0.1, 0.005, 4, b.seg(10, 18)), "#DDF3F3", [0, 0.022, 0], [Math.PI / 2, 0, 0]);
  const leg = "#E98A92";
  b.add(new CylinderGeometry(0.011, 0.012, 0.4, 6), leg, [0.02, 0.21, 0]);
  b.frame([-0.03, 0.4, 0], [0.9, 0, 0], () => {
    b.add(new CylinderGeometry(0.01, 0.01, 0.17, 6), leg, [0, -0.08, 0]);
    b.add(new CylinderGeometry(0.009, 0.009, 0.15, 6), leg, [0, -0.13, -0.07], [1.2, 0, 0]);
  });
  ball(b, 0.12, pink, [0, 0.47, -0.02], [0.85, 0.8, 1.35]);
  for (const side of [-1, 1]) ball(b, 1, darken(pink, 0.08), [side * 0.085, 0.49, -0.05], [0.028, 0.07, 0.14]);
  b.add(new ConeGeometry(0.05, 0.13, 7), darken(pink, 0.12), [0, 0.47, -0.21], [-Math.PI / 2 - 0.2, 0, 0]);
  // The S of the neck.
  const steps = b.seg(8, 13);
  for (let index = 0; index <= steps; index += 1) {
    const t = index / steps;
    ball(b, 0.034 - t * 0.008, pink, [0, 0.5 + t * 0.34, 0.12 + Math.sin(t * Math.PI * 1.55) * 0.085]);
  }
  ball(b, 0.048, pink, [0, 0.86, 0.075], [0.9, 0.95, 1.2]);
  b.add(new ConeGeometry(0.024, 0.075, 7), "#FBE9E4", [0, 0.845, 0.145], [Math.PI / 2 + 0.35, 0, 0]);
  b.add(new ConeGeometry(0.017, 0.05, 6), DARK, [0, 0.815, 0.18], [Math.PI / 2 + 0.95, 0, 0]);
  eyes(b, 0.033, 0.872, 0.096, 0.012);
}

function tortoise(b: Builder, shell: string) {
  const skin = "#A9B77E";
  b.add(
    new SphereGeometry(0.19, b.seg(8, 16), b.seg(4, 8), 0, Math.PI * 2, 0, Math.PI / 2),
    shell,
    [0, 0.07, 0],
    [0, 0, 0],
    [1, 0.85, 1.15],
  );
  b.add(
    new CylinderGeometry(0.2, 0.18, 0.035, b.seg(9, 18)),
    lighten(shell, 0.35),
    [0, 0.07, 0],
    [0, 0, 0],
    [1, 1, 1.15],
  );
  // Scales, each with a paler heart.
  for (let index = 0; index < 7; index += 1) {
    const yaw = (index / 6) * Math.PI * 2;
    const top = index === 6;
    const at: V3 = top ? [0, 0.232, 0] : [Math.sin(yaw) * 0.12, 0.185, Math.cos(yaw) * 0.14];
    const tilt: V3 = top ? [0, 0, 0] : [0.75, yaw, 0];
    b.add(new CylinderGeometry(0.052, 0.062, 0.014, 6), darken(shell, 0.22), at, tilt);
    b.add(new CylinderGeometry(0.028, 0.034, 0.022, 6), lighten(shell, 0.4), at, tilt);
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) ball(b, 0.05, skin, [x * 0.14, 0.04, z * 0.14], [0.9, 0.9, 1.15]);
  ball(b, 0.065, skin, [0, 0.13, 0.27], [0.95, 0.95, 1.1]);
  b.add(new CylinderGeometry(0.035, 0.045, 0.1, 8), skin, [0, 0.1, 0.21], [1.1, 0, 0]);
  eyes(b, 0.037, 0.147, 0.318, 0.016);
  b.add(new ConeGeometry(0.02, 0.06, 5), skin, [0, 0.05, -0.23], [-Math.PI / 2, 0, 0]);
  // A daisy on its back.
  b.frame([0.05, 0.245, 0.03], [0.2, 0, -0.2], () => {
    ring(b, 7, { length: 0.024, width: 0.012, color: "#FFFFFF", y: 0.006, lift: 0.15 });
    dot(b, 0.013, "#F2C230", [0, 0.012, 0]);
  });
}

function cat(b: Builder, fur: string) {
  const patch = "#E5A56B";
  // Sitting on a blue and white cushion.
  ball(b, 0.2, BLUE, [0, 0.04, 0], [1.05, 0.28, 1.05]);
  b.add(new TorusGeometry(0.2, 0.012, 5, b.seg(12, 24)), "#FFFFFF", [0, 0.045, 0], [Math.PI / 2, 0, 0]);
  b.frame([0, 0.07, 0], [0, 0, 0], () => {
    ball(b, 0.115, fur, [0, 0.12, -0.02], [1, 1.2, 1]);
    ball(b, 0.07, patch, [0.05, 0.17, -0.075], [1, 1.1, 0.7]);
    for (const side of [-1, 1]) {
      b.add(new CylinderGeometry(0.024, 0.027, 0.13, 7), fur, [side * 0.042, 0.07, 0.085]);
      ball(b, 0.03, fur, [side * 0.042, 0.02, 0.1], [1, 0.7, 1.2]);
      const color = side > 0 ? patch : fur;
      b.add(new ConeGeometry(0.042, 0.08, 4), color, [side * 0.064, 0.375, 0.03], [0, Math.PI / 4, side * -0.2]);
      b.add(new ConeGeometry(0.024, 0.052, 4), "#F3B8BE", [side * 0.062, 0.367, 0.046], [0, Math.PI / 4, side * -0.2]);
      for (const y of [0.268, 0.255])
        b.add(new BoxGeometry(0.07, 0.003, 0.003), "#B9ADA8", [side * 0.1, y, 0.11], [0, side * -0.4, 0]);
    }
    ball(b, 0.1, fur, [0, 0.285, 0.035], [1.1, 0.92, 0.95]);
    ball(b, 0.055, patch, [0.05, 0.335, 0.045], [1, 0.7, 1]);
    ball(b, 0.035, lighten(fur, 0.5), [0, 0.255, 0.115], [1.3, 0.8, 0.8]);
    dot(b, 0.01, "#E08A94", [0, 0.27, 0.146]);
    eyes(b, 0.045, 0.297, 0.12, 0.02, "#2D5A57");
    // Blue collar with a golden bell.
    b.add(new TorusGeometry(0.068, 0.011, 5, b.seg(10, 18)), BLUE, [0, 0.208, 0.02], [Math.PI / 2, 0, 0]);
    dot(b, 0.018, GOLD, [0, 0.196, 0.092]);
    for (let index = 0; index < 6; index += 1) {
      const angle = 0.2 + index * 0.36;
      ball(b, 0.026, index > 3 ? patch : fur, [Math.cos(angle) * 0.15, 0.03, -0.02 - Math.sin(angle) * 0.1 + 0.02]);
    }
  });
}

// ---------------------------------------------------------------- Date palm

export function datePalm(b: Builder, shape: Extract<ObjectShape, { type: "tree" }>, growth: number, rng: () => number) {
  const height = shape.height * (0.4 + 0.6 * growth);
  const trunk = height * 0.72;
  // Slightly leaning trunk, ringed by the old fronds.
  const rings = b.seg(7, 13);
  const lean = (t: number) => Math.sin(t * 1.4) * height * 0.07;
  for (let index = 0; index < rings; index += 1) {
    const t = index / rings;
    b.add(
      new CylinderGeometry(
        height * (0.05 - t * 0.012),
        height * (0.036 - t * 0.01),
        trunk / rings + 0.012,
        b.seg(6, 9),
      ),
      index % 2 ? shape.trunkColor : darken(shape.trunkColor, 0.13),
      [lean(t), trunk * (t + 0.5 / rings), 0],
      [0, index, 0],
    );
  }
  b.frame([lean(1), trunk, 0], [0, 0, 0], () => {
    cluster(b, height * 0.05, darken(shape.crownColor, 0.15), [0, 0.01, 0]);
    const fronds = b.seg(8, 13);
    for (let index = 0; index < fronds; index += 1) {
      const yaw = (index / fronds) * Math.PI * 2 + rng() * 0.25;
      const upper = index % 2 === 0;
      const color = upper ? shape.crownColor : darken(shape.crownColor, 0.14);
      b.frame([0, 0.02, 0], [0, yaw, 0], () => {
        // An arched frond made of three pieces, each falling a little more.
        let at: V3 = [0, 0, 0];
        for (let piece = 0; piece < 3; piece += 1) {
          const lift = (upper ? 0.75 : 0.3) - piece * 0.62;
          const length = height * 0.075;
          blade(b, length, height * (0.034 - piece * 0.006), 0.006, color, at, 0, lift);
          at = [0, at[1] + Math.sin(lift) * length * 1.8, at[2] + Math.cos(lift) * length * 1.8];
        }
      });
    }
    if (growth >= 0.75)
      for (let bunch = 0; bunch < 4; bunch += 1) {
        const yaw = (bunch / 4) * Math.PI * 2 + 0.5;
        for (let date = 0; date < b.seg(4, 8); date += 1)
          dot(
            b,
            height * 0.013,
            date % 2 ? (shape.fruitColor ?? "#C9752E") : lighten(shape.fruitColor ?? "#C9752E", 0.2),
            [
              Math.sin(yaw) * height * 0.07 + (rng() - 0.5) * 0.05,
              -height * (0.03 + rng() * 0.07),
              Math.cos(yaw) * height * 0.07 + (rng() - 0.5) * 0.05,
            ],
            [1, 1.5, 1],
          );
      }
  });
}

// ---------------------------------------------------------------- Structures

export function tunisianStructure(b: Builder, shape: Extract<ObjectShape, { type: "structure" }>): boolean {
  const round = b.seg(9, 18);
  switch (shape.model) {
    case "blue-door": {
      // Studded blue double door in a white wall with a stone horseshoe arch.
      b.add(new BoxGeometry(0.86, 0.06, 0.34), PALETTE.stone, [0, 0.03, 0.03]);
      b.add(new BoxGeometry(0.8, 0.98, 0.14), PALETTE.white, [0, 0.55, -0.04]);
      b.add(new BoxGeometry(0.88, 0.06, 0.2), "#FFFFFF", [0, 1.06, -0.04]);
      for (const x of [-0.36, -0.12, 0.12, 0.36]) b.add(new BoxGeometry(0.1, 0.07, 0.16), "#FFFFFF", [x, 1.12, -0.04]);
      const arch = (radius: number, depth: number, color: string, z: number) => {
        b.add(new CylinderGeometry(radius, radius, depth, round), color, [0, 0.62, z], [Math.PI / 2, 0, 0]);
        b.add(new BoxGeometry(radius * 1.84, 0.56, depth), color, [0, 0.34, z]);
      };
      arch(0.3, 0.04, "#E6CFA0", 0.035);
      arch(0.245, 0.04, shape.color, 0.05);
      b.add(new BoxGeometry(0.012, 0.76, 0.012), darken(shape.color, 0.4), [0, 0.45, 0.072]);
      for (const side of [-1, 1]) {
        // Black studs drawing a star and an arch, as in Sidi Bou Saïd.
        for (let index = 0; index < 8; index += 1) {
          const angle = (index / 8) * Math.PI * 2;
          dot(b, 0.009, DARK, [side * 0.115 + Math.cos(angle) * 0.055, 0.36 + Math.sin(angle) * 0.075, 0.072]);
        }
        dot(b, 0.012, DARK, [side * 0.115, 0.36, 0.072]);
        for (let index = 0; index < 5; index += 1) {
          const angle = 0.25 + index * 0.27;
          dot(b, 0.009, DARK, [side * Math.cos(angle) * 0.2, 0.62 + Math.sin(angle) * 0.2, 0.072]);
        }
        b.add(new TorusGeometry(0.026, 0.007, 5, 12), GOLD, [side * 0.05, 0.52, 0.082]);
        // Jasmine in terracotta pots.
        b.add(new CylinderGeometry(0.06, 0.045, 0.09, round), PALETTE.terracotta, [side * 0.36, 0.105, 0.12]);
        cluster(b, 0.075, PALETTE.leaf, [side * 0.36, 0.2, 0.12]);
        for (let index = 0; index < 5; index += 1)
          dot(b, 0.014, "#FFFFFF", [
            side * 0.36 + Math.sin(index * 2.4) * 0.06,
            0.19 + (index % 3) * 0.03,
            0.12 + Math.cos(index * 2.4) * 0.065,
          ]);
      }
      // The other side: a small window with blue shutters and flowers.
      b.add(new BoxGeometry(0.3, 0.32, 0.02), "#E6CFA0", [0, 0.6, -0.115]);
      b.add(new BoxGeometry(0.22, 0.24, 0.02), "#BFE3DF", [0, 0.6, -0.12]);
      for (const side of [-1, 1]) b.add(new BoxGeometry(0.11, 0.26, 0.02), shape.color, [side * 0.2, 0.6, -0.125]);
      for (const x of [-0.055, 0, 0.055]) b.add(new BoxGeometry(0.008, 0.24, 0.012), DARK, [x, 0.6, -0.134]);
      b.add(new BoxGeometry(0.34, 0.05, 0.08), PALETTE.terracotta, [0, 0.42, -0.14]);
      for (let index = 0; index < 6; index += 1)
        dot(b, 0.026, index % 2 ? "#EE8FAE" : PALETTE.leaf, [-0.14 + index * 0.056, 0.46, -0.14]);
      // Bougainvillea falling from the wall.
      const color = shape.accent ?? "#D6478E";
      for (let index = 0; index < b.seg(9, 16); index += 1) {
        const t = index / b.seg(9, 16);
        cluster(b, 0.055 - t * 0.02, index % 3 === 0 ? PALETTE.leaf : index % 3 === 1 ? color : lighten(color, 0.25), [
          0.42 - t * 0.1 * (index % 2),
          1.1 - t * 0.62,
          0.06 + (index % 2) * 0.03,
        ]);
      }
      return true;
    }
    case "birdcage": {
      // White wire cage with blue details, on a turned foot.
      const [white, blue] = ["#F4F1EA", shape.color];
      turned(
        b,
        [
          [0, 0],
          [0.16, 0],
          [0.15, 0.03],
          [0.05, 0.06],
          [0.03, 0.2],
          [0.05, 0.3],
          [0.19, 0.34],
          [0, 0.34],
        ],
        blue,
      );
      const bars = b.seg(10, 18);
      for (let index = 0; index < bars; index += 1) {
        const yaw = (index / bars) * Math.PI * 2;
        b.add(new CylinderGeometry(0.005, 0.005, 0.3, 4), white, [Math.sin(yaw) * 0.18, 0.49, Math.cos(yaw) * 0.18]);
        if (index < bars / 2)
          b.add(new TorusGeometry(0.18, 0.005, 3, b.seg(10, 16), Math.PI), white, [0, 0.64, 0], [0, yaw, 0]);
      }
      for (const [y, color] of [
        [0.35, blue],
        [0.49, white],
        [0.64, blue],
      ] as const)
        b.add(new TorusGeometry(0.18, 0.011, 5, round), color, [0, y, 0], [Math.PI / 2, 0, 0]);
      // Scrolls, as on the real ones.
      for (let index = 0; index < 8; index += 1) {
        const yaw = (index / 8) * Math.PI * 2;
        b.add(
          new TorusGeometry(0.036, 0.006, 4, 10),
          index % 2 ? blue : white,
          [Math.sin(yaw) * 0.185, 0.565, Math.cos(yaw) * 0.185],
          [0, yaw, 0],
        );
      }
      b.add(new ConeGeometry(0.03, 0.09, 8), blue, [0, 0.86, 0]);
      dot(b, 0.02, GOLD, [0, 0.92, 0]);
      // A yellow canary on its perch.
      b.add(new CylinderGeometry(0.006, 0.006, 0.34, 5), PALETTE.wood, [0, 0.45, 0], [0, 0, Math.PI / 2]);
      towardsCamera(b, () => {
        ball(b, 0.045, "#F6D043", [0, 0.495, 0], [0.9, 1, 1.2]);
        ball(b, 0.032, "#F9DB62", [0, 0.545, 0.025]);
        b.add(new ConeGeometry(0.01, 0.026, 5), "#E8883A", [0, 0.543, 0.064], [Math.PI / 2, 0, 0]);
        eyes(b, 0.018, 0.552, 0.048, 0.007);
      });
      return true;
    }
    case "tea-table": {
      // Low painted table, brass tray, teapot and glasses of mint tea.
      for (let leg = 0; leg < 6; leg += 1) {
        const yaw = (leg / 6) * Math.PI * 2;
        b.add(
          new BoxGeometry(0.06, 0.2, 0.025),
          shape.color,
          [Math.sin(yaw) * 0.2, 0.1, Math.cos(yaw) * 0.2],
          [0, yaw, 0],
        );
      }
      b.add(new CylinderGeometry(0.25, 0.25, 0.035, 6), shape.color, [0, 0.21, 0]);
      b.add(new CylinderGeometry(0.29, 0.27, 0.02, round), GOLD, [0, 0.24, 0]);
      b.add(new TorusGeometry(0.285, 0.01, 5, b.seg(14, 28)), lighten(GOLD, 0.3), [0, 0.252, 0], [Math.PI / 2, 0, 0]);
      b.frame([-0.05, 0.25, -0.05], [0, 0.6, 0], () => {
        const silver = "#D7DCE0";
        turned(
          b,
          [
            [0, 0],
            [0.055, 0],
            [0.085, 0.05],
            [0.08, 0.1],
            [0.045, 0.145],
            [0.05, 0.155],
            [0, 0.155],
          ],
          silver,
        );
        b.add(new ConeGeometry(0.047, 0.07, round), silver, [0, 0.19, 0]);
        dot(b, 0.013, GOLD, [0, 0.23, 0]);
        b.add(new CylinderGeometry(0.009, 0.018, 0.13, 7), silver, [0.115, 0.1, 0], [0, 0, -0.8]);
        b.add(new TorusGeometry(0.05, 0.009, 5, 12, Math.PI), silver, [-0.075, 0.08, 0], [0, 0, Math.PI / 2]);
      });
      for (const [x, z] of [
        [0.14, 0.06],
        [0.03, 0.17],
        [-0.12, 0.14],
      ] as const) {
        b.add(new CylinderGeometry(0.03, 0.022, 0.065, b.seg(8, 12)), "#B98A2F", [x, 0.283, z]);
        b.add(new TorusGeometry(0.03, 0.004, 4, 12), GOLD, [x, 0.316, z], [Math.PI / 2, 0, 0]);
        for (let leaf = 0; leaf < 3; leaf += 1)
          blade(b, 0.018, 0.01, 0.003, PALETTE.leaf, [x, 0.318, z], leaf * 2.1, 0.8);
      }
      return true;
    }
    case "jar": {
      // Nabeul jar: yellow glaze, green and blue painted bands, a small olive branch.
      turned(
        b,
        [
          [0, 0],
          [0.09, 0],
          [0.1, 0.03],
          [0.17, 0.16],
          [0.2, 0.3],
          [0.17, 0.43],
          [0.09, 0.52],
          [0.075, 0.58],
          [0.11, 0.62],
          [0.085, 0.62],
          [0.06, 0.57],
        ],
        shape.color,
      );
      const green = shape.accent ?? "#3E8E6B";
      for (const [y, r, color] of [
        [0.17, 0.176, green],
        [0.41, 0.181, green],
        [0.53, 0.09, BLUE],
      ] as const)
        b.add(new TorusGeometry(r, 0.012, 5, b.seg(12, 24)), color, [0, y, 0], [Math.PI / 2, 0, 0]);
      for (let index = 0; index < 8; index += 1) {
        const yaw = (index / 8) * Math.PI * 2;
        b.frame([Math.sin(yaw) * 0.197, 0.29, Math.cos(yaw) * 0.197], [0, yaw, 0], () => {
          dot(b, 0.026, index % 2 ? BLUE : green, [0, 0, 0], [1, 1.6, 0.3]);
          dot(b, 0.012, "#FFFFFF", [0, 0, 0.007], [1, 1.6, 0.3]);
        });
      }
      for (const side of [-1, 1])
        b.add(
          new TorusGeometry(0.07, 0.014, 6, b.seg(8, 14), Math.PI),
          shape.color,
          [side * 0.12, 0.5, 0],
          [0, 0, side * -Math.PI * 0.6],
        );
      for (let index = 0; index < 5; index += 1) {
        const yaw = index * 1.3;
        b.frame([0, 0.6, 0], [0.35, yaw, 0], () => {
          b.add(new CylinderGeometry(0.004, 0.006, 0.2, 4), PALETTE.wood, [0, 0.1, 0]);
          for (let leaf = 0; leaf < 5; leaf += 1)
            blade(
              b,
              0.042,
              0.017,
              0.005,
              leaf % 2 ? PALETTE.silver : "#8FBF86",
              [0, 0.07 + leaf * 0.03, 0],
              leaf * 2.2,
              0.5,
            );
        });
      }
      return true;
    }
    case "jasmine-vase": {
      // "Machmoum": tight bunches of jasmine buds, tied with red thread, in a blue vase.
      turned(
        b,
        [
          [0, 0],
          [0.07, 0],
          [0.11, 0.06],
          [0.1, 0.14],
          [0.05, 0.2],
          [0.065, 0.24],
          [0.045, 0.24],
        ],
        shape.color,
      );
      b.add(new TorusGeometry(0.108, 0.008, 5, round), "#FFFFFF", [0, 0.09, 0], [Math.PI / 2, 0, 0]);
      for (const [x, z, h] of [
        [0, 0, 0.3],
        [0.07, 0.03, 0.22],
        [-0.065, 0.04, 0.23],
        [0.01, -0.075, 0.24],
      ] as const)
        b.frame([x * 0.4, 0.22, z * 0.4], [z * 5, 0, -x * 5], () => {
          b.add(new CylinderGeometry(0.007, 0.007, h, 5), PALETTE.leafDark, [0, h / 2, 0]);
          b.add(new CylinderGeometry(0.018, 0.016, 0.03, 8), "#C93A3A", [0, h - 0.03, 0]);
          const buds = b.seg(9, 15);
          for (let bud = 0; bud < buds; bud += 1) {
            const yaw = bud * 2.4;
            const out = Math.sqrt(bud / buds);
            dot(
              b,
              0.018,
              bud % 5 === 0 ? "#F7E3E6" : "#FFFDF6",
              [Math.sin(yaw) * out * 0.056, h + 0.03 + (1 - out) * 0.028, Math.cos(yaw) * out * 0.056],
              [1, 1.7, 1],
            );
          }
        });
      return true;
    }
    case "swing": {
      // Wooden swing hung with flowers.
      const wood = shape.color;
      for (const x of [-0.4, 0.4])
        for (const z of [-1, 1])
          b.add(new CylinderGeometry(0.022, 0.028, 1.02, b.seg(6, 9)), wood, [x, 0.49, z * 0.13], [z * -0.24, 0, 0]);
      b.add(
        new CylinderGeometry(0.026, 0.026, 0.94, b.seg(6, 9)),
        darken(wood, 0.12),
        [0, 0.98, 0],
        [0, 0, Math.PI / 2],
      );
      for (const x of [-0.2, 0.2]) {
        b.add(new CylinderGeometry(0.007, 0.007, 0.68, 5), "#E8DCC4", [x, 0.64, 0]);
        for (let index = 0; index < 5; index += 1)
          dot(b, 0.018, index % 2 ? "#FFFFFF" : (shape.accent ?? "#EE8FAE"), [x, 0.4 + index * 0.12, 0.012]);
      }
      b.add(new BoxGeometry(0.48, 0.03, 0.18), wood, [0, 0.3, 0]);
      b.add(new BoxGeometry(0.42, 0.045, 0.15), lighten(shape.accent ?? "#EE8FAE", 0.45), [0, 0.335, 0]);
      const blooms = b.seg(9, 17);
      for (let index = 0; index < blooms; index += 1) {
        const x = -0.44 + (0.88 * index) / (blooms - 1);
        cluster(b, 0.05, index % 2 ? PALETTE.leaf : PALETTE.leafDark, [x, 0.99 + (index % 2) * 0.02, 0.01]);
        if (index % 2 === 0)
          b.add(new DodecahedronGeometry(0.032, b.seg(0, 1)), index % 4 ? "#FFFFFF" : (shape.accent ?? "#EE8FAE"), [
            x,
            1.0,
            0.05,
          ]);
      }
      return true;
    }
    default:
      return false;
  }
}
