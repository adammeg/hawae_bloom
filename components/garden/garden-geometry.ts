import {
  BoxGeometry,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  Euler,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Matrix4,
  MeshStandardMaterial,
  OctahedronGeometry,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createRng } from "@/shared/random";
import type { ObjectShape } from "@/shared/types";

/**
 * Garden models, "Tunisian garden in miniature ceramic": matte, faceted
 * shapes; Nabeul terracotta pots for the herbs; Sidi Bou Saïd white and blue
 * on the structures; recognisable plants (lavender spikes, olive trees,
 * hoopoe…).
 *
 * Performance: every object is baked into ONE geometry with vertex colours,
 * cached by (shape, growth, detail) and shared by identical objects, with one
 * shared material. A garden of 100 objects costs about 100 draw calls instead
 * of 1,500.
 */

type V3 = [number, number, number];

const PALETTE = {
  stem: "#5E8C68",
  leaf: "#6F9E76",
  leafDark: "#4F7E5C",
  silver: "#A9BFA3",
  soil: "#6B4A35",
  terracotta: "#C46A44",
  terracottaRim: "#D98A5F",
  stone: "#D9D2C3",
  stoneDark: "#B7AE9C",
  water: "#8ED1D1",
  white: "#F7F5F0",
  sidiBouSaid: "#3A6E9E",
  brass: "#B58B3E",
  ink: "#2F2A28",
  wood: "#9C7651",
};

/** Shared by every garden object: one material, colours carried by the geometry. */
export const GARDEN_MATERIAL = new MeshStandardMaterial({ vertexColors: true, roughness: 0.82, flatShading: true });

class Builder {
  private parts: BufferGeometry[] = [];
  private frames: Matrix4[] = [new Matrix4()];
  private color = new Color();

  constructor(private readonly segments: number) {}

  /** Low or high segment count, depending on the detail level. */
  seg(low: number, high: number) {
    return this.segments >= 10 ? high : low;
  }

  /** Runs `draw` with a local frame (position, rotation in YXZ order, scale). */
  frame(at: V3, rot: V3, draw: () => void, scale = 1) {
    const local = new Matrix4().compose(
      new Vector3(...at),
      new Quaternion().setFromEuler(new Euler(rot[0], rot[1], rot[2], "YXZ")),
      new Vector3(scale, scale, scale),
    );
    this.frames.push(new Matrix4().multiplyMatrices(this.frames[this.frames.length - 1], local));
    draw();
    this.frames.pop();
  }

  add(geometry: BufferGeometry, color: string, at: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    if (flat !== geometry) geometry.dispose();
    flat.deleteAttribute("uv");
    flat.deleteAttribute("normal");
    const local = new Matrix4().compose(
      new Vector3(...at),
      new Quaternion().setFromEuler(new Euler(rot[0], rot[1], rot[2], "YXZ")),
      new Vector3(...scale),
    );
    flat.applyMatrix4(new Matrix4().multiplyMatrices(this.frames[this.frames.length - 1], local));
    this.color.set(color);
    const count = flat.getAttribute("position").count;
    const colors = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      colors[index * 3] = this.color.r;
      colors[index * 3 + 1] = this.color.g;
      colors[index * 3 + 2] = this.color.b;
    }
    flat.setAttribute("color", new Float32BufferAttribute(colors, 3));
    this.parts.push(flat);
    return this;
  }

  bake(): BufferGeometry {
    const merged = mergeGeometries(this.parts, false) ?? new BufferGeometry();
    for (const part of this.parts) part.dispose();
    merged.computeVertexNormals();
    merged.computeBoundingSphere();
    return merged;
  }
}

// ---------------------------------------------------------------- Shared pieces

/** An elongated, flattened ellipsoid pointing along +Z from the origin (petal, leaf, wing). */
function blade(
  b: Builder,
  length: number,
  width: number,
  thickness: number,
  color: string,
  at: V3,
  yaw: number,
  lift: number,
) {
  const geometry = new SphereGeometry(1, b.seg(5, 7), b.seg(3, 4));
  geometry.scale(width, thickness, length);
  geometry.translate(0, 0, length);
  b.add(geometry, color, at, [-lift, yaw, 0]);
}

/** A ring of blades around the Y axis. */
function ring(
  b: Builder,
  count: number,
  options: { length: number; width: number; color: string; y: number; lift: number; offset?: number; radius?: number },
) {
  for (let index = 0; index < count; index += 1) {
    const yaw = ((index + (options.offset ?? 0)) / count) * Math.PI * 2;
    const r = options.radius ?? 0;
    blade(
      b,
      options.length,
      options.width,
      options.width * 0.25,
      options.color,
      [Math.sin(yaw) * r, options.y, Math.cos(yaw) * r],
      yaw,
      options.lift,
    );
  }
}

function stem(b: Builder, height: number, color = PALETTE.stem, radius = 0.02) {
  b.add(new CylinderGeometry(radius * 0.8, radius, height, 5), color, [0, height / 2, 0]);
}

/** A faceted foliage cluster. */
function cluster(b: Builder, radius: number, color: string, at: V3, squash = 0.85) {
  b.add(new IcosahedronGeometry(radius, 0), color, at, [0, radius * 7, 0], [1, squash, 1]);
}

/** Nabeul terracotta pot with soil; returns the soil height. */
function pot(b: Builder, radius = 0.15) {
  const height = radius * 1.1;
  b.add(new CylinderGeometry(radius, radius * 0.72, height, b.seg(8, 12)), PALETTE.terracotta, [0, height / 2, 0]);
  b.add(new CylinderGeometry(radius * 1.12, radius * 1.08, height * 0.22, b.seg(8, 12)), PALETTE.terracottaRim, [
    0,
    height,
    0,
  ]);
  b.add(new CylinderGeometry(radius * 0.95, radius * 0.95, 0.01, b.seg(8, 12)), PALETTE.soil, [0, height + 0.005, 0]);
  return height;
}

function lighten(hex: string, amount: number) {
  return `#${new Color(hex).lerp(new Color("#FFFFFF"), amount).getHexString()}`;
}

function darken(hex: string, amount: number) {
  return `#${new Color(hex).lerp(new Color("#1E2A24"), amount).getHexString()}`;
}

// ---------------------------------------------------------------- Flowers

function buildFlower(b: Builder, shape: Extract<ObjectShape, { type: "flower" }>, growth: number) {
  const height = shape.height * (0.5 + 0.5 * growth);
  const open = growth >= 0.75;
  const form = shape.form ?? "daisy";

  if (form === "spike") {
    // Lavender: several stems, each topped by a column of small buds.
    const stems = b.seg(3, 5);
    for (let index = 0; index < stems; index += 1) {
      const yaw = (index / stems) * Math.PI * 2;
      const lean = index === 0 ? 0 : 0.22;
      b.frame([0, 0, 0], [lean, yaw, 0], () => {
        stem(b, height, PALETTE.silver, 0.012);
        const buds = open ? b.seg(5, 8) : 3;
        for (let bud = 0; bud < buds; bud += 1) {
          const y = height * (0.62 + (0.38 * bud) / buds);
          b.add(new OctahedronGeometry(0.028 - bud * 0.0015, 0), bud % 2 ? shape.petalColor : shape.centerColor, [
            0,
            y,
            0,
          ]);
        }
      });
    }
    for (let index = 0; index < 6; index += 1)
      blade(b, height * 0.35, 0.012, 0.004, PALETTE.silver, [0, 0.02, 0], (index / 6) * Math.PI * 2, 1.1);
    return;
  }

  // Head tilted slightly forward, like a real flower.
  const headTilt = form === "sunflower" ? 0.45 : 0.15;
  stem(b, height, PALETTE.stem, form === "sunflower" ? 0.03 : 0.02);
  blade(b, 0.11, 0.04, 0.01, PALETTE.leaf, [0, height * 0.35, 0], 0.4, 0.5);
  blade(b, 0.1, 0.035, 0.01, PALETTE.leaf, [0, height * 0.55, 0], 0.4 + Math.PI, 0.6);

  b.frame([0, height, 0], [headTilt, 0, 0], () => {
    if (!open) {
      b.add(new SphereGeometry(0.05, b.seg(5, 7), b.seg(4, 5)), shape.petalColor, [0, 0.03, 0], [0, 0, 0], [1, 1.5, 1]);
      ring(b, 4, { length: 0.04, width: 0.02, color: PALETTE.stem, y: 0, lift: 1.2 });
      return;
    }
    const cap = b.seg(8, 18);
    const petals = Math.min(shape.petals, cap);
    switch (form) {
      case "cup": // Poppy: few wide petals forming a cup, dark heart.
        ring(b, petals, { length: 0.075, width: 0.065, color: shape.petalColor, y: 0, lift: 0.95 });
        b.add(new SphereGeometry(0.025, 6, 5), shape.centerColor, [0, 0.03, 0]);
        break;
      case "sunflower":
        ring(b, petals, { length: 0.1, width: 0.03, color: shape.petalColor, y: 0, lift: 0.1, radius: 0.08 });
        ring(b, petals, {
          length: 0.085,
          width: 0.028,
          color: darken(shape.petalColor, 0.1),
          y: -0.01,
          lift: 0.05,
          radius: 0.08,
          offset: 0.5,
        });
        b.add(new CylinderGeometry(0.1, 0.1, 0.04, b.seg(8, 14)), shape.centerColor, [0, 0.01, 0]);
        break;
      case "rose": {
        // Layered cup: tight centre, then rings opening outwards.
        b.add(new SphereGeometry(0.04, 6, 5), shape.centerColor, [0, 0.04, 0], [0, 0, 0], [1, 1.2, 1]);
        const layers = b.seg(2, 3);
        for (let layer = 0; layer < layers; layer += 1) {
          ring(b, Math.max(5, Math.round(petals / layers)), {
            length: 0.05 + layer * 0.02,
            width: 0.045 + layer * 0.01,
            color: layer === 0 ? shape.centerColor : layer === 1 ? shape.petalColor : lighten(shape.petalColor, 0.25),
            y: 0.01,
            lift: 1.25 - layer * 0.35,
            offset: layer * 0.37,
          });
        }
        break;
      }
      case "iris":
        ring(b, 3, { length: 0.1, width: 0.04, color: shape.petalColor, y: 0.02, lift: 1.25 }); // standards
        ring(b, 3, {
          length: 0.11,
          width: 0.045,
          color: darken(shape.petalColor, 0.15),
          y: 0.01,
          lift: -0.55,
          offset: 0.5,
        }); // falls
        ring(b, 3, { length: 0.04, width: 0.012, color: shape.centerColor, y: 0.02, lift: -0.2, offset: 0.5 }); // beards
        break;
      default: // Daisy, chamomile.
        ring(b, petals, { length: 0.075, width: 0.022, color: shape.petalColor, y: 0, lift: 0.18 });
        b.add(new SphereGeometry(0.04, b.seg(6, 8), 4), shape.centerColor, [0, 0.012, 0], [0, 0, 0], [1, 0.55, 1]);
    }
  });
}

// ---------------------------------------------------------------- Trees

function buildTree(b: Builder, shape: Extract<ObjectShape, { type: "tree" }>, growth: number, rng: () => number) {
  const height = shape.height * (0.4 + 0.6 * growth);
  const mature = growth >= 0.75;
  const form =
    shape.form ?? (shape.crown === "blossom" ? "orange-blossom" : shape.crown === "cone" ? "weeping" : "fig");
  const trunk = height * 0.45;

  if (form === "olive") {
    // Gnarled twin trunk, silvery foliage in loose clumps.
    for (const side of [-1, 1]) {
      b.frame([side * 0.03, 0, 0], [0, 0, side * 0.22], () => {
        b.add(
          new CylinderGeometry(height * 0.035, height * 0.065, trunk * 1.1, 5),
          shape.trunkColor,
          [0, trunk * 0.55, 0],
          [0, side, 0],
        );
      });
    }
    b.add(new CylinderGeometry(height * 0.08, height * 0.1, 0.12, 6), darken(shape.trunkColor, 0.15), [0, 0.06, 0]);
    const clumps = b.seg(6, 9);
    for (let index = 0; index < clumps; index += 1) {
      const yaw = (index / clumps) * Math.PI * 2 + rng() * 0.6;
      const r = height * (0.14 + rng() * 0.12);
      cluster(
        b,
        height * (0.13 + rng() * 0.05),
        index % 3 === 0 ? PALETTE.silver : index % 3 === 1 ? shape.crownColor : darken(shape.crownColor, 0.12),
        [Math.sin(yaw) * r, trunk + height * (0.12 + rng() * 0.18), Math.cos(yaw) * r],
        0.6,
      );
    }
    if (mature)
      for (let index = 0; index < 6; index += 1) {
        const yaw = rng() * Math.PI * 2;
        b.add(new SphereGeometry(0.025, 5, 4), "#3F3B4A", [
          Math.sin(yaw) * height * 0.25,
          trunk + height * 0.1,
          Math.cos(yaw) * height * 0.25,
        ]);
      }
    return;
  }

  b.add(new CylinderGeometry(height * 0.04, height * 0.07, trunk, 6), shape.trunkColor, [0, trunk / 2, 0]);

  if (form === "weeping") {
    // Willow: rounded top and long drooping strands.
    cluster(b, height * 0.22, shape.crownColor, [0, trunk + height * 0.18, 0], 0.7);
    const strands = b.seg(8, 14);
    for (let index = 0; index < strands; index += 1) {
      const yaw = (index / strands) * Math.PI * 2;
      const length = height * (0.4 + rng() * 0.15);
      b.add(
        new ConeGeometry(height * 0.05, length, 4),
        index % 2 ? shape.crownColor : darken(shape.crownColor, 0.1),
        [Math.sin(yaw) * height * 0.2, trunk + height * 0.2 - length / 2, Math.cos(yaw) * height * 0.2],
        [Math.PI, yaw, 0],
      );
    }
    return;
  }

  const leaves = form === "orange-blossom" ? "#5F8F66" : shape.crownColor;
  const spread = form === "fig" ? 1.25 : 1;
  const clumps = b.seg(5, 8);
  cluster(b, height * 0.22 * spread, leaves, [0, trunk + height * 0.2, 0], 0.8);
  for (let index = 0; index < clumps; index += 1) {
    const yaw = (index / clumps) * Math.PI * 2;
    const r = height * 0.17 * spread;
    cluster(
      b,
      height * (0.12 + rng() * 0.05) * spread,
      index % 2 ? leaves : darken(leaves, 0.12),
      [Math.sin(yaw) * r, trunk + height * (0.12 + rng() * 0.2), Math.cos(yaw) * r],
      form === "fig" ? 0.65 : 0.85,
    );
  }
  if (!mature) return;
  const dots = (count: number, color: string, size: number) => {
    for (let index = 0; index < count; index += 1) {
      const yaw = rng() * Math.PI * 2;
      const up = rng() * 0.9 + 0.1;
      const r = height * 0.3 * spread;
      b.add(new SphereGeometry(size, 5, 4), color, [
        Math.sin(yaw) * r * Math.cos(up * 0.6),
        trunk + height * (0.15 + up * 0.25),
        Math.cos(yaw) * r * Math.cos(up * 0.6),
      ]);
    }
  };
  if (form === "citrus" && shape.fruitColor) dots(b.seg(5, 8), shape.fruitColor, 0.04);
  if (form === "orange-blossom") {
    dots(b.seg(6, 10), shape.crownColor, 0.028);
    if (shape.fruitColor) dots(b.seg(3, 5), shape.fruitColor, 0.04);
  }
}

// ---------------------------------------------------------------- Shrubs and herbs

function buildPlant(b: Builder, shape: Extract<ObjectShape, { type: "plant" }>, growth: number, rng: () => number) {
  const height = shape.height * (0.4 + 0.6 * growth);
  const mature = growth >= 0.75;
  const form = shape.form;

  if (form === "mint" || form === "sage" || form === "rosemary") {
    const soil = pot(b);
    const count = Math.min(shape.leaves, b.seg(6, 12));
    for (let index = 0; index < count; index += 1) {
      const yaw = (index / count) * Math.PI * 2 + rng() * 0.4;
      if (form === "rosemary") {
        b.add(
          new ConeGeometry(0.018, height, 4),
          index % 2 ? shape.color : darken(shape.color, 0.15),
          [Math.sin(yaw) * 0.05, soil + height / 2, Math.cos(yaw) * 0.05],
          [0.15, yaw, 0],
        );
      } else if (form === "sage") {
        blade(
          b,
          height * 0.45,
          0.04,
          0.012,
          index % 2 ? shape.color : lighten(shape.color, 0.15),
          [0, soil + 0.02, 0],
          yaw,
          0.75 + rng() * 0.3,
        );
      } else {
        cluster(b, 0.05 + rng() * 0.02, index % 2 ? shape.color : darken(shape.color, 0.12), [
          Math.sin(yaw) * 0.07,
          soil + height * (0.3 + rng() * 0.5),
          Math.cos(yaw) * 0.07,
        ]);
      }
    }
    return;
  }

  if (form === "climbing-rose") {
    // Small wooden trellis covered with leaves and roses.
    for (const x of [-0.2, 0.2])
      b.add(new BoxGeometry(0.03, height * 1.2, 0.03), PALETTE.wood, [x, height * 0.6, -0.1]);
    for (let bar = 1; bar <= 3; bar += 1)
      b.add(new BoxGeometry(0.43, 0.02, 0.02), PALETTE.wood, [0, (height * 1.2 * bar) / 4, -0.1]);
    for (let index = 0; index < b.seg(6, 10); index += 1) {
      const x = (rng() - 0.5) * 0.4;
      const y = height * (0.2 + rng() * 0.9);
      cluster(b, 0.07, index % 2 ? PALETTE.leaf : PALETTE.leafDark, [x, y, -0.06]);
      if (mature && index % 2 === 0) b.add(new DodecahedronGeometry(0.035, 0), shape.color, [x + 0.03, y + 0.03, 0]);
    }
    return;
  }

  // Bushes: jasmine, bougainvillea and generic shrubs.
  const flowers = form === "jasmine" ? "#FFFFFF" : form === "bougainvillea" ? shape.color : null;
  const leaves = form === "bougainvillea" ? PALETTE.leafDark : form === "jasmine" ? shape.color : shape.color;
  const count = Math.min(Math.max(4, Math.round(shape.leaves / 2)), b.seg(5, 8));
  for (let index = 0; index < count; index += 1) {
    const yaw = (index / count) * Math.PI * 2 + rng() * 0.5;
    const r = 0.1 + rng() * 0.06;
    const y = height * (0.3 + rng() * 0.45);
    cluster(b, height * 0.22 + 0.02, index % 2 ? leaves : darken(leaves, 0.12), [
      Math.sin(yaw) * r,
      y,
      Math.cos(yaw) * r,
    ]);
    if (flowers && mature) {
      if (form === "bougainvillea")
        cluster(
          b,
          height * 0.12,
          index % 2 ? flowers : lighten(flowers, 0.2),
          [Math.sin(yaw) * (r + 0.07), y + 0.05, Math.cos(yaw) * (r + 0.07)],
          0.7,
        );
      else
        b.add(
          new OctahedronGeometry(0.025, 0),
          flowers,
          [Math.sin(yaw) * (r + 0.1), y + 0.04, Math.cos(yaw) * (r + 0.1)],
          [0, 0, 0],
          [1, 0.4, 1],
        );
    }
  }
  cluster(b, height * 0.25, leaves, [0, height * 0.75, 0]);
}

// ---------------------------------------------------------------- Animals

function buildAnimal(b: Builder, shape: Extract<ObjectShape, { type: "animal" }>) {
  if (shape.species === "butterfly") {
    // Resting on a small flower stem, wings open in a V.
    stem(b, 0.4, PALETTE.stem, 0.012);
    b.add(new SphereGeometry(0.035, 6, 4), "#F4D6DA", [0, 0.4, 0], [0, 0, 0], [1, 0.5, 1]);
    b.frame([0, 0.45, 0], [0, 0, 0], () => {
      b.add(new CylinderGeometry(0.012, 0.01, 0.12, 5), PALETTE.ink, [0, 0, 0], [Math.PI / 2, 0, 0]);
      for (const side of [-1, 1]) {
        b.frame([0, 0, 0], [0, 0, side * 0.5], () => {
          b.add(new SphereGeometry(1, 6, 4), shape.color, [side * 0.08, 0, 0.025], [0, 0, 0], [0.08, 0.008, 0.065]);
          b.add(
            new SphereGeometry(1, 6, 4),
            lighten(shape.color, 0.35),
            [side * 0.06, 0, -0.045],
            [0, 0, 0],
            [0.055, 0.008, 0.045],
          );
        });
      }
    });
    return;
  }
  if (shape.species === "bird") {
    const hoopoe = shape.form === "hoopoe";
    // Perched on a stone.
    b.add(new DodecahedronGeometry(0.12, 0), PALETTE.stoneDark, [0, 0.07, 0], [0, 0.4, 0], [1.2, 0.6, 1]);
    b.frame([0, 0.17, 0], [0, 0, 0], () => {
      const body = hoopoe ? "#D49A62" : shape.color;
      b.add(new SphereGeometry(0.1, 7, 5), body, [0, 0.07, 0], [0, 0, 0], [0.85, 0.85, 1.25]);
      if (!hoopoe) b.add(new SphereGeometry(0.075, 6, 4), "#E8C35A", [0, 0.05, 0.04], [0, 0, 0], [0.9, 0.9, 1]); // yellow belly
      b.add(new SphereGeometry(0.065, 7, 5), body, [0, 0.16, 0.1]);
      if (!hoopoe) b.add(new SphereGeometry(0.045, 6, 4), "#FFFFFF", [0, 0.15, 0.13], [0, 0, 0], [1.1, 0.8, 0.6]); // white cheek
      b.add(
        new ConeGeometry(0.018, hoopoe ? 0.15 : 0.05, 4),
        hoopoe ? PALETTE.ink : "#3E4A48",
        [0, 0.15, hoopoe ? 0.23 : 0.18],
        [-Math.PI / 2 - (hoopoe ? 0.25 : 0), 0, 0],
      );
      b.add(
        new BoxGeometry(0.08, 0.015, 0.14),
        hoopoe ? PALETTE.ink : darken(shape.color, 0.25),
        [0, 0.06, -0.15],
        [-0.35, 0, 0],
      );
      for (const side of [-1, 1]) {
        if (hoopoe) {
          for (let stripe = 0; stripe < 4; stripe += 1)
            b.add(new BoxGeometry(0.02, 0.07, 0.04), stripe % 2 ? "#FFFFFF" : PALETTE.ink, [
              side * 0.085,
              0.07,
              0.04 - stripe * 0.04,
            ]);
        } else {
          b.add(
            new SphereGeometry(1, 6, 4),
            darken(shape.color, 0.15),
            [side * 0.075, 0.08, -0.02],
            [0, 0, 0],
            [0.025, 0.06, 0.1],
          );
        }
      }
      if (hoopoe)
        // Fanned crest, black tipped.
        for (let index = 0; index < 5; index += 1) {
          const angle = -0.9 + index * 0.45;
          b.frame([0, 0.2, 0.08], [angle, 0, 0], () => {
            b.add(new ConeGeometry(0.018, 0.11, 4), "#E09A52", [0, 0.055, 0]);
            b.add(new ConeGeometry(0.012, 0.03, 4), PALETTE.ink, [0, 0.12, 0]);
          });
        }
    });
    return;
  }
  // Rabbit.
  b.add(new SphereGeometry(0.15, 7, 5), shape.color, [0, 0.14, 0], [0, 0, 0], [1, 0.85, 1.25]);
  b.add(new SphereGeometry(0.095, 7, 5), shape.color, [0, 0.25, 0.15]);
  b.add(new SphereGeometry(0.045, 5, 4), "#FFFFFF", [0, 0.17, -0.19]);
  b.add(new SphereGeometry(0.015, 4, 3), "#E8A9B4", [0, 0.25, 0.24]);
  for (const side of [-1, 1]) {
    b.add(new SphereGeometry(1, 6, 4), shape.color, [side * 0.04, 0.38, 0.13], [0, 0, side * 0.15], [0.03, 0.1, 0.02]);
    b.add(
      new SphereGeometry(1, 5, 3),
      "#F4D6DA",
      [side * 0.04, 0.38, 0.145],
      [0, 0, side * 0.15],
      [0.016, 0.075, 0.01],
    );
    b.add(new SphereGeometry(0.014, 4, 3), PALETTE.ink, [side * 0.05, 0.27, 0.23]);
  }
}

// ---------------------------------------------------------------- Structures

export type Glow = { at: V3; radius: number; height: number; color: string };

function buildStructure(b: Builder, shape: Extract<ObjectShape, { type: "structure" }>): Glow | null {
  const round = b.seg(8, 16);
  switch (shape.model) {
    case "bench": {
      // Slatted seat and back; legs painted Sidi Bou Saïd blue.
      for (let slat = 0; slat < 3; slat += 1)
        b.add(new BoxGeometry(0.78, 0.035, 0.08), shape.color, [0, 0.24, -0.1 + slat * 0.1]);
      for (let slat = 0; slat < 2; slat += 1)
        b.add(new BoxGeometry(0.78, 0.07, 0.03), shape.color, [0, 0.38 + slat * 0.1, -0.16], [-0.15, 0, 0]);
      for (const x of [-0.33, 0.33]) {
        b.add(new BoxGeometry(0.05, 0.24, 0.05), PALETTE.sidiBouSaid, [x, 0.12, 0.08]);
        b.add(new BoxGeometry(0.05, 0.52, 0.05), PALETTE.sidiBouSaid, [x, 0.26, -0.15]);
      }
      return null;
    }
    case "lantern":
      // Brass fanous: base, glass body (glowing), pointed dome and finial.
      b.add(new CylinderGeometry(0.1, 0.12, 0.05, 6), PALETTE.ink, [0, 0.025, 0]);
      b.add(new CylinderGeometry(0.022, 0.03, 0.5, 6), PALETTE.ink, [0, 0.3, 0]);
      b.add(new CylinderGeometry(0.1, 0.08, 0.03, 6), PALETTE.brass, [0, 0.56, 0]);
      for (let side = 0; side < 6; side += 1) {
        const yaw = (side / 6) * Math.PI * 2;
        b.add(new BoxGeometry(0.012, 0.2, 0.012), PALETTE.brass, [Math.sin(yaw) * 0.09, 0.67, Math.cos(yaw) * 0.09]);
      }
      b.add(new ConeGeometry(0.12, 0.16, 6), PALETTE.brass, [0, 0.85, 0]);
      b.add(new SphereGeometry(0.025, 5, 4), shape.color, [0, 0.95, 0]);
      return { at: [0, 0.67, 0], radius: 0.08, height: 0.19, color: "#FFD98A" };
    case "birdbath":
      b.add(new CylinderGeometry(0.15, 0.17, 0.05, round), shape.color, [0, 0.025, 0]);
      b.add(new CylinderGeometry(0.05, 0.08, 0.36, round), shape.color, [0, 0.22, 0]);
      b.add(new TorusGeometry(0.06, 0.015, 4, round), PALETTE.stoneDark, [0, 0.22, 0], [Math.PI / 2, 0, 0]);
      b.add(new CylinderGeometry(0.26, 0.12, 0.09, round), shape.color, [0, 0.44, 0]);
      b.add(new CylinderGeometry(0.22, 0.22, 0.01, round), PALETTE.water, [0, 0.485, 0]);
      return null;
    case "fountain": {
      // Octagonal basin with a zellige band of alternating tiles.
      b.add(new CylinderGeometry(0.48, 0.5, 0.22, 8), PALETTE.white, [0, 0.11, 0]);
      const tiles = 16;
      const zellige = [shape.color, "#E8C35A", PALETTE.white, PALETTE.sidiBouSaid];
      for (let tile = 0; tile < tiles; tile += 1) {
        const yaw = (tile / tiles) * Math.PI * 2;
        b.add(
          new BoxGeometry(0.17, 0.07, 0.01),
          zellige[tile % zellige.length],
          [Math.sin(yaw) * 0.49, 0.12, Math.cos(yaw) * 0.49],
          [0, yaw, 0],
        );
      }
      b.add(new CylinderGeometry(0.43, 0.43, 0.01, 8), PALETTE.water, [0, 0.225, 0]);
      b.add(new CylinderGeometry(0.06, 0.08, 0.42, round), PALETTE.white, [0, 0.42, 0]);
      b.add(new CylinderGeometry(0.2, 0.08, 0.08, 8), shape.color, [0, 0.66, 0]);
      b.add(new CylinderGeometry(0.17, 0.17, 0.01, 8), PALETTE.water, [0, 0.705, 0]);
      b.add(new SphereGeometry(0.04, 6, 4), "#C9A84C", [0, 0.76, 0]);
      return null;
    }
    case "pond": {
      // Water ringed with stones, lily pads and a flower.
      b.add(new CylinderGeometry(0.42, 0.42, 0.02, round), shape.color, [0, 0.04, 0]);
      const stones = b.seg(9, 14);
      for (let stone = 0; stone < stones; stone += 1) {
        const yaw = (stone / stones) * Math.PI * 2;
        b.add(
          new DodecahedronGeometry(0.075, 0),
          stone % 2 ? PALETTE.stone : PALETTE.stoneDark,
          [Math.sin(yaw) * 0.45, 0.04, Math.cos(yaw) * 0.45],
          [0, yaw, 0],
          [1.2, 0.6, 1],
        );
      }
      for (const [x, z] of [
        [-0.15, 0.08],
        [0.12, -0.12],
        [0.05, 0.18],
      ] as const)
        b.add(new CylinderGeometry(0.07, 0.07, 0.01, 7, 1, false, 0, Math.PI * 1.8), PALETTE.leaf, [x, 0.056, z]);
      ring(b, 6, { length: 0.04, width: 0.02, color: "#F4D6DA", y: 0.06, lift: 0.7 });
      return null;
    }
    case "bridge": {
      // Arched deck of planks with rails.
      const planks = b.seg(7, 11);
      for (let plank = 0; plank < planks; plank += 1) {
        const t = plank / (planks - 1);
        const angle = Math.PI * (1 - t);
        b.add(
          new BoxGeometry(0.1, 0.03, 0.34),
          plank % 2 ? shape.color : darken(shape.color, 0.1),
          [Math.cos(angle) * 0.42, Math.sin(angle) * 0.16 + 0.04, 0],
          [0, 0, (t - 0.5) * -0.7],
        );
      }
      for (const z of [-0.17, 0.17]) {
        b.add(new BoxGeometry(0.86, 0.025, 0.025), PALETTE.sidiBouSaid, [0, 0.36, z]);
        for (const x of [-0.36, 0, 0.36])
          b.add(new BoxGeometry(0.025, 0.2 + (x === 0 ? 0.05 : 0), 0.025), PALETTE.sidiBouSaid, [x, 0.25, z]);
      }
      return null;
    }
    case "gazebo": {
      // Sidi Bou Saïd kiosk: white columns, white dome, blue band.
      b.add(new CylinderGeometry(0.47, 0.5, 0.08, 8), PALETTE.stone, [0, 0.04, 0]);
      for (let column = 0; column < 6; column += 1) {
        const yaw = (column / 6) * Math.PI * 2;
        b.add(new CylinderGeometry(0.03, 0.035, 0.62, 6), shape.color, [
          Math.sin(yaw) * 0.36,
          0.39,
          Math.cos(yaw) * 0.36,
        ]);
      }
      b.add(new CylinderGeometry(0.46, 0.46, 0.08, round), PALETTE.sidiBouSaid, [0, 0.74, 0]);
      b.add(new SphereGeometry(0.42, round, b.seg(4, 6), 0, Math.PI * 2, 0, Math.PI / 2), shape.color, [0, 0.78, 0]);
      b.add(new SphereGeometry(0.04, 5, 4), "#C9A84C", [0, 1.22, 0]);
      return null;
    }
    case "arch": {
      // Arch with leaves and flowers climbing it.
      b.add(new TorusGeometry(0.38, 0.04, 5, b.seg(10, 16), Math.PI), shape.color, [0, 0.42, 0]);
      for (const x of [-0.38, 0.38]) b.add(new CylinderGeometry(0.04, 0.045, 0.42, 6), shape.color, [x, 0.21, 0]);
      const blooms = b.seg(6, 10);
      for (let index = 0; index < blooms; index += 1) {
        const angle = (index / (blooms - 1)) * Math.PI;
        const at: V3 = [Math.cos(angle) * 0.38, 0.42 + Math.sin(angle) * 0.38, 0.03];
        cluster(b, 0.06, index % 2 ? PALETTE.leaf : PALETTE.leafDark, at);
        if (index % 2 === 0)
          b.add(new DodecahedronGeometry(0.03, 0), index % 4 ? "#FFFFFF" : "#E7A3B3", [at[0], at[1], at[2] + 0.05]);
      }
      return null;
    }
  }
}

function buildSeed(b: Builder, shape: Extract<ObjectShape, { type: "seed" }>) {
  b.add(
    new SphereGeometry(0.14, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2),
    PALETTE.soil,
    [0, 0, 0],
    [0, 0, 0],
    [1, 0.45, 1],
  );
  b.add(new SphereGeometry(0.035, 5, 4), shape.color, [0.04, 0.06, 0.02], [0, 0, 0], [1, 0.7, 1.3]);
  stem(b, 0.08, PALETTE.stem, 0.008);
  blade(b, 0.04, 0.018, 0.005, PALETTE.leaf, [0, 0.08, 0], 0, 0.4);
  blade(b, 0.04, 0.018, 0.005, PALETTE.leaf, [0, 0.08, 0], Math.PI, 0.4);
}

// ---------------------------------------------------------------- Cache

/**
 * `fit`: display scale. Small objects (flowers, herbs, birds) are enlarged up
 * to 2× for readability on phones; the footprint stays within 1.3 cells and,
 * except for trees, the height within 1.6 units so nothing towers over the rest.
 */
export type GardenGeometry = { geometry: BufferGeometry; glow: Glow | null; fit: number };

const MAX_ENLARGE = 2;
const MAX_HEIGHT = 1.6;
const MAX_FOOTPRINT = 1.3;

const cache = new Map<string, GardenGeometry>();

function seedOf(text: string) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
  return hash >>> 0;
}

/** Baked, cached geometry for a shape at a growth level (rounded) and detail level. */
export function gardenGeometry(shape: ObjectShape, growth: number, detail: number): GardenGeometry {
  const key = `${JSON.stringify(shape)}|${growth.toFixed(2)}|${detail}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const b = new Builder(detail);
  const rng = createRng(seedOf(JSON.stringify(shape)));
  let glow: Glow | null = null;
  switch (shape.type) {
    case "flower":
      buildFlower(b, shape, growth);
      break;
    case "tree":
      buildTree(b, shape, growth, rng);
      break;
    case "plant":
      buildPlant(b, shape, growth, rng);
      break;
    case "animal":
      buildAnimal(b, shape);
      break;
    case "structure":
      glow = buildStructure(b, shape);
      break;
    case "seed":
      buildSeed(b, shape);
      break;
  }
  const geometry = b.bake();
  let fit: number;
  if (growth >= 1) {
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    const footprint = Math.max(box.max.x - box.min.x, box.max.z - box.min.z, 0.01);
    const heightCap = shape.type === "tree" ? Infinity : MAX_HEIGHT / Math.max(box.max.y, 0.01);
    fit = Math.min(MAX_ENLARGE, MAX_FOOTPRINT / footprint, heightCap);
  } else {
    // Same scale as the mature object, so growth stays visible.
    fit = gardenGeometry(shape, 1, detail).fit;
  }
  const result = { geometry, glow, fit };
  cache.set(key, result);
  return result;
}

// ---------------------------------------------------------------- Terrain

export const TERRAIN_MATERIAL = new MeshStandardMaterial({ vertexColors: true, roughness: 1 });

/** Every tile and the base slab in one geometry (one draw call instead of ~150). */
export function terrainGeometry(
  tiles: { x: number; z: number; color: string }[],
  base: { width: number; color: string },
): BufferGeometry {
  const b = new Builder(6);
  b.add(new BoxGeometry(base.width, 0.4, base.width), base.color, [0, -0.3, 0]);
  for (const tile of tiles) b.add(new BoxGeometry(0.98, 0.1, 0.98), tile.color, [tile.x, -0.05, tile.z]);
  return b.bake();
}
