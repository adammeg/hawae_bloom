import {
  BoxGeometry,
  BufferGeometry,
  CircleGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  Float32BufferAttribute,
  EqualStencilFunc,
  MeshStandardMaterial,
  ReplaceStencilOp,
  SphereGeometry,
  AlwaysStencilFunc,
  type Material,
} from "three";
import { createRng } from "@/shared/random";
import { blade, Builder, darken, lighten } from "./garden-kit";

/**
 * The garden floor: a small floating island. Bevelled tiles of slightly
 * different heights, grass tufts and tiny flowers on the free cells, stepping
 * stones on the path, and layers of earth and rock underneath. Everything is
 * baked in one geometry (one draw call).
 */
export type TerrainTile = {
  x: number;
  z: number;
  color: string;
  kind?: "grass" | "path" | "water" | "locked";
  /** Nothing stands on the cell: small details may grow there. */
  free?: boolean;
};

/** The floor marks the screen (stencil 1), so that shadows are only drawn on it, and only once. */
export const TERRAIN_MATERIAL = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
Object.assign(TERRAIN_MATERIAL, {
  stencilWrite: true,
  stencilRef: 1,
  stencilFunc: AlwaysStencilFunc,
  stencilZPass: ReplaceStencilOp,
} satisfies Partial<Material>);

/** Shadow of the garden objects: the same grey however many shadows overlap (where the phone has a stencil buffer). */
export const SHADOW_STENCIL = {
  stencilWrite: true,
  stencilRef: 1,
  stencilFunc: EqualStencilFunc,
} satisfies Partial<Material>;

/** A square tile with sloping edges, which catch the light. */
function tileGeometry(size: number, height: number, bevel: number) {
  const o = size / 2;
  const i = o - bevel;
  const ring = (r: number, y: number) =>
    [
      [-r, y, -r],
      [-r, y, r],
      [r, y, r],
      [r, y, -r],
    ] as const;
  const top = ring(i, 0);
  const edge = ring(o, -bevel * 0.8);
  const foot = ring(o, -height);
  const positions: number[] = [];
  const quad = (a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[]) =>
    positions.push(...a, ...b, ...c, ...a, ...c, ...d);
  quad(top[0], top[1], top[2], top[3]);
  for (let side = 0; side < 4; side += 1) {
    const next = (side + 1) % 4;
    quad(top[next]!, top[side]!, edge[side]!, edge[next]!);
    quad(edge[next]!, edge[side]!, foot[side]!, foot[next]!);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function terrainGeometry(
  tiles: TerrainTile[],
  base: { width: number; color: string },
  /** Fewer details (economy mode). */
  simple = false,
): BufferGeometry {
  const b = new Builder(simple ? 6 : 12);
  const rng = createRng(20261223);
  const half = base.width / 2;

  // Earth under the grass, narrowing downwards like a floating island.
  const layers = [
    { width: base.width, y: -0.2, height: 0.24, color: lighten(base.color, 0.1) },
    { width: base.width - 0.12, y: -0.5, height: 0.38, color: base.color },
    { width: base.width - 0.4, y: -0.86, height: 0.36, color: darken(base.color, 0.16) },
    { width: base.width - 0.9, y: -1.2, height: 0.34, color: darken(base.color, 0.3) },
  ];
  for (const layer of layers)
    b.add(new BoxGeometry(layer.width, layer.height, layer.width), layer.color, [0, layer.y, 0]);
  if (!simple)
    for (let index = 0; index < 44; index += 1) {
      const side = index % 4;
      const along = (rng() - 0.5) * base.width * 0.94;
      const depth = rng();
      const out = half - 0.02 - depth * 0.28;
      b.add(
        new DodecahedronGeometry(0.13 + rng() * 0.16, 0),
        index % 3 ? darken(base.color, 0.1 + depth * 0.2) : "#B7AE9C",
        side === 0
          ? [along, -0.4 - depth * 0.7, out]
          : side === 1
            ? [out, -0.4 - depth * 0.7, along]
            : side === 2
              ? [along, -0.4 - depth * 0.7, -out]
              : [-out, -0.4 - depth * 0.7, along],
        [rng() * 3, rng() * 3, 0],
        [1.2, 0.8, 1],
      );
    }

  for (const tile of tiles) {
    const { kind = "grass", free = false } = tile;
    const drop = kind === "water" ? 0.07 : kind === "path" ? 0.03 : rng() * 0.025;
    b.add(tileGeometry(1, 0.16, kind === "water" ? 0.015 : 0.05), tile.color, [tile.x, -drop, tile.z]);
    if (simple) continue;
    const spot = () => (rng() - 0.5) * 0.72;

    if (kind === "path") {
      const stones = 4;
      for (let stone = 0; stone < stones; stone += 1) {
        const color = stone % 2 ? "#D9D2C3" : "#CBC1AE";
        b.add(
          new CylinderGeometry(0.15 + rng() * 0.05, 0.19 + rng() * 0.03, 0.05, 7),
          color,
          [
            tile.x + (stone % 2 ? 0.23 : -0.23) + spot() * 0.12,
            -0.015,
            tile.z + (stone < 2 ? -0.23 : 0.23) + spot() * 0.12,
          ],
          [0, rng() * 3, 0],
        );
      }
    } else if (kind === "water") {
      if (free && rng() < 0.5)
        b.add(
          new CircleGeometry(0.13 + rng() * 0.06, 9, 0.4, Math.PI * 1.75),
          rng() < 0.5 ? "#6F9E76" : "#7FB08A",
          [tile.x + spot(), -0.055, tile.z + spot()],
          [-Math.PI / 2, 0, rng() * 6],
        );
    } else if (kind === "grass" && free) {
      const tufts = rng() < 0.75 ? 1 + Math.floor(rng() * 2) : 0;
      for (let tuft = 0; tuft < tufts; tuft += 1) {
        const [x, z] = [tile.x + spot(), tile.z + spot()];
        const color = tuft % 2 ? darken(tile.color, 0.22) : darken(tile.color, 0.12);
        for (let leaf = 0; leaf < 4; leaf += 1)
          blade(b, 0.055 + rng() * 0.03, 0.016, 0.008, color, [x, -0.02, z], (leaf / 4) * 6.28 + rng(), 1.05);
      }
      if (rng() < 0.3) {
        const [x, z] = [tile.x + spot(), tile.z + spot()];
        const petal = ["#FFFFFF", "#F4D6DA", "#F6DE8D"][Math.floor(rng() * 3)]!;
        b.add(new SphereGeometry(0.042, 6, 4), petal, [x, 0.045, z], [0, 0, 0], [1, 0.45, 1]);
        b.add(new SphereGeometry(0.017, 5, 3), "#E8C35A", [x, 0.066, z]);
      }
    }
  }
  return b.bake({ ground: false });
}

/** Mist over the zones still to unlock: soft low clouds instead of grey blocks. */
export function mistGeometry(
  zones: { x0: number; z0: number; x1: number; z1: number }[],
  simple = false,
): BufferGeometry {
  const b = new Builder(simple ? 6 : 12);
  const rng = createRng(1953);
  for (const zone of zones) {
    // Low, and kept inside the zone: a cloud must not hide the objects behind it.
    const columns = Math.max(2, Math.round((zone.x1 - zone.x0 + 1) / 0.95));
    const rows = Math.max(2, Math.round((zone.z1 - zone.z0 + 1) / 0.95));
    for (let column = 0; column < columns; column += 1)
      for (let row = 0; row < rows; row += 1) {
        const size = 0.46 + rng() * 0.24;
        const at = (from: number, to: number, share: number) =>
          Math.min(to + 0.42 - size, Math.max(from - 0.42 + size, from - 0.5 + share * (to - from + 1)));
        b.add(
          new SphereGeometry(size, b.seg(8, 11), b.seg(5, 7)),
          rng() < 0.6 ? "#FFFFFF" : "#F6EDF3",
          [
            at(zone.x0, zone.x1, (column + 0.3 + rng() * 0.4) / columns),
            0.03 + rng() * 0.05,
            at(zone.z0, zone.z1, (row + 0.3 + rng() * 0.4) / rows),
          ],
          [0, 0, 0],
          [1.12, 0.55, 1.12],
        );
      }
  }
  return b.bake({ ground: false });
}
