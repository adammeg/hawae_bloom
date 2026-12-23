/* eslint-disable react/no-unknown-property -- three.js props (position, args, attach…) are valid on react-three-fiber elements. */
import { useEffect, useMemo } from "react";
import {
  BufferGeometry,
  Euler,
  Float32BufferAttribute,
  Matrix4,
  MeshBasicMaterial,
  Quaternion,
  IncrementStencilOp,
  Vector3,
} from "three";
import type { Ambience } from "./garden-ambience";
import { SHADOW_STENCIL } from "./garden-terrain";

/**
 * Shadows without a shadow map (unreliable and costly on small phones):
 * - each object's own shape, flattened on the ground away from the sun;
 * - a soft dark spot right under it, which makes it stand on the grass.
 * Economy mode keeps the soft spots only (one draw call).
 */
export type ShadowItem = {
  id: string;
  geometry: BufferGeometry;
  fit: number;
  x: number;
  z: number;
  /** Radians. */
  rotation: number;
};

/** Low suns would draw shadows across the whole garden. */
const MAX_SLOPE = 0.75;
const GROUND = 0.012;

/** Flattens the world on the ground, along the sun rays. */
export function shadowProjection(sun: readonly [number, number, number]): Matrix4 {
  const [x, y, z] = sun;
  const slope = Math.hypot(x, z) / Math.max(y, 0.01);
  const cut = slope > MAX_SLOPE ? MAX_SLOPE / slope : 1;
  const [sx, sz] = [(-x / Math.max(y, 0.01)) * cut, (-z / Math.max(y, 0.01)) * cut];
  // Rows: x' = x + sx·y, y' = GROUND, z' = z + sz·y.
  return new Matrix4().set(1, sx, 0, 0, 0, 0, 0, GROUND, 0, sz, 1, 0, 0, 0, 0, 1);
}

/** Soft spots under every object, in one geometry; the fourth colour value is the opacity. */
export function contactGeometry(items: readonly ShadowItem[]): BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const steps = 14;
  for (const item of items) {
    if (!item.geometry.boundingBox) item.geometry.computeBoundingBox();
    const box = item.geometry.boundingBox!;
    const radius = Math.min(0.72, (Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2) * item.fit + 0.07);
    const point = (angle: number, r: number, alpha: number) => {
      positions.push(item.x + Math.cos(angle) * r, GROUND / 2, item.z + Math.sin(angle) * r);
      colors.push(0, 0, 0, alpha);
    };
    for (let step = 0; step < steps; step += 1) {
      const [a, c] = [(step / steps) * Math.PI * 2, ((step + 1) / steps) * Math.PI * 2];
      const [inner, dark, mid] = [radius * 0.55, 0.85, 0.6];
      point(0, 0, dark);
      point(c, inner, mid);
      point(a, inner, mid);
      point(a, inner, mid);
      point(c, inner, mid);
      point(c, radius, 0);
      point(a, inner, mid);
      point(c, radius, 0);
      point(a, radius, 0);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 4));
  return geometry;
}

export function Shadows({
  items,
  ambience,
  economy,
}: {
  items: readonly ShadowItem[];
  ambience: Ambience;
  economy: boolean;
}) {
  const { color, opacity } = ambience.shadow;
  const contact = useMemo(() => contactGeometry(items), [items]);
  useEffect(() => () => contact.dispose(), [contact]);
  const [spot, cast] = useMemo(
    () => [
      new MeshBasicMaterial({
        color,
        vertexColors: true,
        transparent: true,
        opacity: opacity * 1.2,
        depthWrite: false,
      }),
      // Each pixel is darkened once, even where shapes overlap.
      new MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        ...SHADOW_STENCIL,
        stencilZPass: IncrementStencilOp,
      }),
    ],
    [color, opacity],
  );
  useEffect(
    () => () => {
      spot.dispose();
      cast.dispose();
    },
    [spot, cast],
  );
  const matrices = useMemo(() => {
    const projection = shadowProjection(ambience.sun.position);
    return items.map((item) =>
      projection
        .clone()
        .multiply(
          new Matrix4().compose(
            new Vector3(item.x, 0, item.z),
            new Quaternion().setFromEuler(new Euler(0, item.rotation, 0)),
            new Vector3(item.fit, item.fit, item.fit),
          ),
        ),
    );
  }, [items, ambience.sun.position]);

  return (
    <>
      <mesh geometry={contact} material={spot} renderOrder={1} raycast={() => null} />
      {economy
        ? null
        : items.map((item, index) => (
            <mesh
              key={item.id}
              geometry={item.geometry}
              material={cast}
              matrix={matrices[index]}
              matrixAutoUpdate={false}
              frustumCulled={false}
              renderOrder={2}
              raycast={() => null}
            />
          ))}
    </>
  );
}
