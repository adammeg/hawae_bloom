/* eslint-disable react/no-unknown-property -- three.js props (position, args, attach…) are valid on react-three-fiber elements. */
import type { ObjectShape } from "@/shared/types";

/**
 * Procedural low-poly models built from the catalogue's shape descriptions.
 * No asset download: every object is a handful of primitive meshes, which
 * keeps the garden light on ordinary phones. `detail` lowers the segment
 * count in economy mode.
 */
type ModelProps = { shape: ObjectShape; growth: number; detail: number };

function Petals({
  count,
  radius,
  color,
  y,
  size,
  detail,
}: {
  count: number;
  radius: number;
  color: string;
  y: number;
  size: number;
  detail: number;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * radius, y, Math.sin(angle) * radius]}
            scale={[1, 0.35, 0.6]}
            rotation={[0, -angle, 0]}
          >
            <sphereGeometry args={[size, detail, Math.max(4, detail - 2)]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
        );
      })}
    </>
  );
}

function Flower({ shape, growth, detail }: ModelProps & { shape: Extract<ObjectShape, { type: "flower" }> }) {
  const height = shape.height * growth;
  const head = 0.09 + 0.06 * growth;
  return (
    <group>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.025, 0.03, height, 5]} />
        <meshStandardMaterial color="#6F9E7A" />
      </mesh>
      <mesh position={[0, height, 0]}>
        <sphereGeometry args={[head * 0.55, detail, detail]} />
        <meshStandardMaterial color={shape.centerColor} roughness={0.7} />
      </mesh>
      <Petals
        count={Math.min(shape.petals, detail >= 10 ? 18 : 8)}
        radius={head}
        color={shape.petalColor}
        y={height}
        size={head * 0.7}
        detail={Math.max(5, detail - 4)}
      />
    </group>
  );
}

function Tree({ shape, growth, detail }: ModelProps & { shape: Extract<ObjectShape, { type: "tree" }> }) {
  const height = shape.height * (0.4 + 0.6 * growth);
  const trunk = height * 0.45;
  const crown = height * 0.32;
  return (
    <group>
      <mesh position={[0, trunk / 2, 0]}>
        <cylinderGeometry args={[0.05 * height, 0.08 * height, trunk, 6]} />
        <meshStandardMaterial color={shape.trunkColor} roughness={0.9} />
      </mesh>
      {shape.crown === "cone" ? (
        <mesh position={[0, trunk + crown * 0.9, 0]}>
          <coneGeometry args={[crown * 1.05, crown * 2.2, detail]} />
          <meshStandardMaterial color={shape.crownColor} roughness={0.85} flatShading />
        </mesh>
      ) : (
        <mesh position={[0, trunk + crown * 0.8, 0]} scale={[1, 0.85, 1]}>
          <icosahedronGeometry args={[crown, detail >= 10 ? 1 : 0]} />
          <meshStandardMaterial color={shape.crownColor} roughness={0.85} flatShading />
        </mesh>
      )}
      {shape.crown === "blossom"
        ? Array.from({ length: 6 }, (_, index) => {
            const angle = (index / 6) * Math.PI * 2;
            return (
              <mesh
                key={index}
                position={[
                  Math.cos(angle) * crown * 0.75,
                  trunk + crown * (0.8 + (index % 2) * 0.3),
                  Math.sin(angle) * crown * 0.75,
                ]}
              >
                <sphereGeometry args={[crown * 0.18, 6, 6]} />
                <meshStandardMaterial color="#FFFFFF" emissive="#F4D6DA" emissiveIntensity={0.2} />
              </mesh>
            );
          })
        : null}
    </group>
  );
}

function Plant({ shape, growth }: ModelProps & { shape: Extract<ObjectShape, { type: "plant" }> }) {
  const height = shape.height * (0.4 + 0.6 * growth);
  return (
    <group>
      {Array.from({ length: shape.leaves }, (_, index) => {
        const angle = (index / shape.leaves) * Math.PI * 2;
        const tilt = 0.35 + (index % 3) * 0.12;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.08, height / 2, Math.sin(angle) * 0.08]}
            rotation={[Math.sin(angle) * tilt, 0, -Math.cos(angle) * tilt]}
          >
            <coneGeometry args={[0.06, height, 4]} />
            <meshStandardMaterial color={shape.color} roughness={0.85} flatShading />
          </mesh>
        );
      })}
    </group>
  );
}

function Animal({ shape }: ModelProps & { shape: Extract<ObjectShape, { type: "animal" }> }) {
  if (shape.species === "butterfly") {
    return (
      <group position={[0, 0.55, 0]}>
        <mesh>
          <capsuleGeometry args={[0.02, 0.12, 2, 4]} />
          <meshStandardMaterial color="#2F3B3B" />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.1, 0, 0]} rotation={[0, 0, side * 0.4]}>
            <boxGeometry args={[0.18, 0.01, 0.14]} />
            <meshStandardMaterial color={shape.color} />
          </mesh>
        ))}
      </group>
    );
  }
  if (shape.species === "bird") {
    return (
      <group position={[0, 0.18, 0]}>
        <mesh scale={[1, 0.85, 1.3]}>
          <sphereGeometry args={[0.13, 8, 8]} />
          <meshStandardMaterial color={shape.color} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.06, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.03, 0.08, 5]} />
          <meshStandardMaterial color="#C9A84C" />
        </mesh>
      </group>
    );
  }
  return (
    <group position={[0, 0.14, 0]}>
      <mesh scale={[1, 0.85, 1.25]}>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshStandardMaterial color={shape.color} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.12, 0.15]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshStandardMaterial color={shape.color} roughness={0.9} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.035, 0.26, 0.15]}>
          <capsuleGeometry args={[0.02, 0.1, 2, 4]} />
          <meshStandardMaterial color={shape.color} />
        </mesh>
      ))}
    </group>
  );
}

function Structure({ shape, detail }: ModelProps & { shape: Extract<ObjectShape, { type: "structure" }> }) {
  const material = <meshStandardMaterial color={shape.color} roughness={0.75} />;
  switch (shape.model) {
    case "bench":
      return (
        <group>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[0.75, 0.06, 0.28]} />
            {material}
          </mesh>
          <mesh position={[0, 0.4, -0.12]}>
            <boxGeometry args={[0.75, 0.3, 0.05]} />
            {material}
          </mesh>
          {[-0.3, 0.3].map((x) => (
            <mesh key={x} position={[x, 0.1, 0]}>
              <boxGeometry args={[0.06, 0.2, 0.24]} />
              {material}
            </mesh>
          ))}
        </group>
      );
    case "lantern":
      return (
        <group>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.025, 0.035, 0.6, 6]} />
            <meshStandardMaterial color="#3E4A48" />
          </mesh>
          <mesh position={[0, 0.66, 0]}>
            <boxGeometry args={[0.16, 0.18, 0.16]} />
            <meshStandardMaterial color={shape.color} emissive={shape.color} emissiveIntensity={0.6} />
          </mesh>
        </group>
      );
    case "birdbath":
      return (
        <group>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.05, 0.09, 0.4, detail]} />
            {material}
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.24, 0.12, 0.08, detail]} />
            {material}
          </mesh>
          <mesh position={[0, 0.465, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.01, detail]} />
            <meshStandardMaterial color="#9FD6D6" />
          </mesh>
        </group>
      );
    case "fountain":
      return (
        <group>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.45, 0.48, 0.2, detail * 2]} />
            {material}
          </mesh>
          <mesh position={[0, 0.205, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 0.01, detail * 2]} />
            <meshStandardMaterial color="#8ED1D1" />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 0.4, detail]} />
            <meshStandardMaterial color="#C9A84C" />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.18, 0.08, 0.07, detail]} />
            {material}
          </mesh>
        </group>
      );
    case "pond":
      return (
        <group>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.46, 0.46, 0.04, detail * 2]} />
            <meshStandardMaterial color="#D9D2C3" />
          </mesh>
          <mesh position={[0, 0.055, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 0.01, detail * 2]} />
            <meshStandardMaterial color={shape.color} roughness={0.2} metalness={0.1} />
          </mesh>
        </group>
      );
    case "bridge":
      return (
        <group>
          <mesh position={[0, 0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.16, 0.16, 0.9, detail, 1, true, 0, Math.PI]} />
            <meshStandardMaterial color={shape.color} side={2} />
          </mesh>
          {[-0.18, 0.18].map((z) => (
            <mesh key={z} position={[0, 0.34, z]}>
              <boxGeometry args={[0.9, 0.04, 0.03]} />
              {material}
            </mesh>
          ))}
        </group>
      );
    case "gazebo":
      return (
        <group>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.06, 8]} />
            {material}
          </mesh>
          {Array.from({ length: 6 }, (_, index) => {
            const angle = (index / 6) * Math.PI * 2;
            return (
              <mesh key={index} position={[Math.cos(angle) * 0.36, 0.4, Math.sin(angle) * 0.36]}>
                <cylinderGeometry args={[0.025, 0.025, 0.7, 5]} />
                {material}
              </mesh>
            );
          })}
          <mesh position={[0, 0.92, 0]}>
            <coneGeometry args={[0.55, 0.36, 6]} />
            <meshStandardMaterial color="#0A5C5C" flatShading />
          </mesh>
        </group>
      );
    case "arch":
      return (
        <group>
          <mesh position={[0, 0.02, 0]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.38, 0.045, 6, detail * 2, Math.PI]} />
            <meshStandardMaterial color={shape.color} />
          </mesh>
          {[-0.38, 0.38].map((x) => (
            <mesh key={x} position={[x, 0.0, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.05, 6]} />
              {material}
            </mesh>
          ))}
        </group>
      );
  }
}

export function GardenModel(props: ModelProps) {
  switch (props.shape.type) {
    case "flower":
      return <Flower {...props} shape={props.shape} />;
    case "tree":
      return <Tree {...props} shape={props.shape} />;
    case "plant":
      return <Plant {...props} shape={props.shape} />;
    case "animal":
      return <Animal {...props} shape={props.shape} />;
    case "structure":
      return <Structure {...props} shape={props.shape} />;
    case "seed":
      return (
        <mesh position={[0, 0.06, 0]}>
          <sphereGeometry args={[0.07, 6, 6]} />
          <meshStandardMaterial color={props.shape.color} />
        </mesh>
      );
  }
}
