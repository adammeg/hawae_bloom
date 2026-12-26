/* eslint-disable react/no-unknown-property -- three.js props (position, args, attach…) are valid on react-three-fiber elements. */
import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import { type Group, type Mesh, type MeshBasicMaterial } from "three";
import type { ObjectShape } from "@/shared/types";
import { WIND } from "./garden-kit";

/**
 * The garden breathes: a light wind in the plants, rings on the water, animals
 * that move a little. Everything stops with "reduce motion" and economy mode.
 */
export function Wind({ animate }: { animate: boolean }) {
  useFrame(({ clock }) => {
    WIND.time.value = clock.elapsedTime;
    WIND.strength.value = animate ? 1 : 0;
  });
  return null;
}

/** Gentle movement of an animal: the mascot hovers, the others breathe. */
export function Alive({
  shape,
  phase,
  animate,
  children,
}: {
  shape: ObjectShape;
  phase: number;
  animate: boolean;
  children: ReactNode;
}) {
  const group = useRef<Group>(null);
  const flying = shape.type === "animal" && (shape.species === "fairy" || shape.species === "butterfly");
  const moves = animate && shape.type === "animal";
  useFrame(({ clock }) => {
    if (!group.current) return;
    const time = clock.elapsedTime + phase;
    const fairy = shape.type === "animal" && shape.species === "fairy";
    group.current.position.y = moves && fairy ? 0.05 + Math.sin(time * 1.6) * 0.05 : 0;
    group.current.rotation.y = moves ? Math.sin(time * (flying ? 0.7 : 0.35)) * (flying ? 0.22 : 0.07) : 0;
    const breath = moves && !flying ? 1 + Math.sin(time * 2.1) * 0.014 : 1;
    group.current.scale.set(1, breath, 1);
  });
  return <group ref={group}>{children}</group>;
}

/** Rings widening on the water, in turn. */
export function Ripples({
  spots,
  animate,
}: {
  spots: readonly { x: number; z: number; y: number; size: number }[];
  animate: boolean;
}) {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    group.current?.children.forEach((child, index) => {
      const spot = spots[index];
      if (!spot) return;
      const life = (clock.elapsedTime * 0.28 + index * 0.37) % 1;
      const size = spot.size * (0.15 + life * 0.85);
      child.scale.set(size, size, 1);
      ((child as Mesh).material as MeshBasicMaterial).opacity = 0.55 * (1 - life);
    });
  });
  if (!animate) return null;
  return (
    <group ref={group}>
      {spots.map((spot) => (
        <mesh
          key={`${spot.x}:${spot.z}`}
          position={[spot.x, spot.y, spot.z]}
          rotation={[-Math.PI / 2, 0, 0]}
          renderOrder={4}
          raycast={() => null}
        >
          <ringGeometry args={[0.9, 1, 28]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}
