import {
  BufferGeometry,
  Color,
  CylinderGeometry,
  Euler,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Shared toolkit of the garden models (see `garden-geometry.ts` and the
 * fairy-tale catalogue in `garden-fairy.ts`).
 *
 * Garden models, "Tunisian garden in miniature ceramic": matte, rounded
 * shapes; Nabeul terracotta pots for the herbs; Sidi Bou Saïd white and blue
 * on the structures; recognisable plants (lavender spikes, olive trees,
 * hoopoe…).
 *
 * Performance: every object is baked into ONE geometry with vertex colours,
 * cached by (shape, growth, detail) and shared by identical objects, with one
 * shared material. A garden of 100 objects costs about 100 draw calls instead
 * of 1,500.
 */

export type V3 = [number, number, number];

export const PALETTE = {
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
export const GARDEN_MATERIAL = new MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });

/** Shared by every plant: moved by `Wind` (see garden-life.tsx). */
export const WIND = { time: { value: 0 }, strength: { value: 0 } };

/** Flowers, plants and trees: the same material, bending with the wind, more at the top than at the foot. */
export const PLANT_MATERIAL = GARDEN_MATERIAL.clone();
PLANT_MATERIAL.onBeforeCompile = (shader) => {
  shader.uniforms.windTime = WIND.time;
  shader.uniforms.windStrength = WIND.strength;
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nuniform float windTime;\nuniform float windStrength;")
    .replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      vec3 windRoot = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
      float windBend = max(0.0, position.y - 0.12);
      windBend = windBend * windBend / (0.6 + windBend) * windStrength;
      transformed.x += windBend * 0.05 * sin(windTime * 1.3 + windRoot.x * 0.7 + windRoot.z * 0.4);
      transformed.z += windBend * 0.03 * sin(windTime * 1.7 + windRoot.z * 0.8 + position.y * 1.5);`,
    );
};
PLANT_MATERIAL.customProgramCacheKey = () => "garden-wind";

export class Builder {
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
    // The shapes keep their own normals: round ones are smooth, boxes keep crisp edges.
    if (!flat.getAttribute("normal")) flat.computeVertexNormals();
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

  bake({ ground = true }: { ground?: boolean } = {}): BufferGeometry {
    const merged = mergeGeometries(this.parts, false) ?? new BufferGeometry();
    for (const part of this.parts) part.dispose();
    if (merged.getAttribute("position")) shade(merged, ground);
    merged.computeBoundingSphere();
    return merged;
  }
}

/**
 * Relief painted in the vertex colours, free at display time: faces turned to
 * the sky are lighter, undersides darker, and objects darken near the ground.
 */
function shade(geometry: BufferGeometry, ground: boolean) {
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const color = geometry.getAttribute("color");
  let top = 0.01;
  if (ground) for (let index = 0; index < position.count; index += 1) top = Math.max(top, position.getY(index));
  const reach = Math.min(0.45, top * 0.6);
  for (let index = 0; index < position.count; index += 1) {
    const up = normal.getY(index);
    let light = up >= 0 ? 0.9 + up * 0.14 : 0.9 + up * 0.28;
    if (ground) {
      const height = Math.min(1, Math.max(0, position.getY(index) / reach));
      light *= 0.75 + 0.25 * Math.sqrt(height);
    }
    color.setXYZ(
      index,
      Math.min(1, color.getX(index) * light),
      Math.min(1, color.getY(index) * light),
      Math.min(1, color.getZ(index) * light),
    );
  }
}

// ---------------------------------------------------------------- Shared pieces

/** An elongated, flattened ellipsoid pointing along +Z from the origin (petal, leaf, wing). */
export function blade(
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
export function ring(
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

export function stem(b: Builder, height: number, color = PALETTE.stem, radius = 0.02) {
  b.add(new CylinderGeometry(radius * 0.8, radius, height, 5), color, [0, height / 2, 0]);
}

/** A rounded foliage cluster. */
export function cluster(b: Builder, radius: number, color: string, at: V3, squash = 0.85) {
  b.add(new IcosahedronGeometry(radius, b.seg(0, 1)), color, at, [0, radius * 7, 0], [1, squash, 1]);
}

/** Nabeul terracotta pot with soil; returns the soil height. */
export function pot(b: Builder, radius = 0.15) {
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

export function lighten(hex: string, amount: number) {
  return `#${new Color(hex).lerp(new Color("#FFFFFF"), amount).getHexString()}`;
}

export function darken(hex: string, amount: number) {
  return `#${new Color(hex).lerp(new Color("#1E2A24"), amount).getHexString()}`;
}

/** A soft emissive piece drawn on top of the baked mesh (lantern glass, glowing roots…). */
export type Glow = { at: V3; radius: number; height: number; color: string };
