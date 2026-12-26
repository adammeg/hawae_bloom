/* eslint-disable react/no-unknown-property -- three.js props (position, args, attach…) are valid on react-three-fiber elements. */
import type { ObjectShape } from "@/shared/types";
import { GARDEN_MATERIAL, gardenGeometry } from "./garden-geometry";
import { PLANT_MATERIAL } from "./garden-kit";

/**
 * One garden object: a single mesh whose geometry is baked and cached in
 * `garden-geometry.ts` (shared by identical objects), plus a soft glow for
 * lanterns. `detail` lowers the segment count in economy mode.
 */
type ModelProps = { shape: ObjectShape; growth: number; detail: number; glow?: number };

export function GardenModel({ shape, growth, detail, glow: glowLevel = 1 }: ModelProps) {
  const { geometry, glow, fit } = gardenGeometry(shape, growth, detail);
  // Glass domes and pots stay still.
  const plant =
    shape.type === "tree" || shape.type === "plant" || (shape.type === "flower" && !shape.dome && !shape.pot);
  return (
    <group scale={fit}>
      <mesh geometry={geometry} material={plant ? PLANT_MATERIAL : GARDEN_MATERIAL} />
      {glow ? (
        <mesh position={glow.at}>
          <cylinderGeometry args={[glow.radius, glow.radius, glow.height, 6]} />
          <meshStandardMaterial
            color={glow.color}
            emissive={glow.color}
            emissiveIntensity={0.9 * glowLevel}
            transparent
            opacity={0.85}
          />
        </mesh>
      ) : null}
    </group>
  );
}
