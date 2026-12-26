/* eslint-disable react/no-unknown-property -- three.js props (position, args, attach…) are valid on react-three-fiber elements. */
/* eslint-disable react-hooks/immutability -- three.js objects are animated by mutation inside useFrame, the react-three-fiber pattern. */
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  Fog,
  LinearFilter,
  Points,
  PointsMaterial,
  RGBAFormat,
  SRGBColorSpace,
} from "three";
import { createRng } from "@/shared/random";
import type { Ambience } from "./garden-ambience";

/** Soft round light, generated once (no image asset). */
function makeGlowTexture() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = (x + 0.5) / size - 0.5;
      const dy = (y + 0.5) / size - 0.5;
      const falloff = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) * 2);
      const index = (y * size + x) * 4;
      data[index] = 255;
      data[index + 1] = 255;
      data[index + 2] = 255;
      data[index + 3] = Math.round(255 * falloff * falloff);
    }
  }
  const texture = new DataTexture(data, size, size, RGBAFormat);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * With an orthographic camera, point sizes are in screen pixels: convert a
 * size in world units with the camera zoom (pixels per unit) and pixel ratio.
 */
function pixelSize(worldSize: number, zoom: number, pixelRatio: number) {
  return worldSize * zoom * pixelRatio;
}

let glowTexture: DataTexture | null = null;
const getGlowTexture = () => (glowTexture ??= makeGlowTexture());

/** Vertical sky gradient as the scene background, plus a soft haze. */
export function Sky({ ambience }: { ambience: Ambience }) {
  const scene = useThree((state) => state.scene);
  useEffect(() => {
    const [top, middle, bottom] = ambience.sky.map((hex) => new Color(hex));
    const height = 32;
    const data = new Uint8Array(height * 4);
    for (let row = 0; row < height; row += 1) {
      const t = row / (height - 1); // 0 = bottom, 1 = top
      const color = t < 0.5 ? bottom.clone().lerp(middle, t * 2) : middle.clone().lerp(top, (t - 0.5) * 2);
      // The texture holds display colours, while three.js mixes linear ones.
      color.convertLinearToSRGB();
      data.set([color.r * 255, color.g * 255, color.b * 255, 255], row * 4);
    }
    const texture = new DataTexture(data, 1, height, RGBAFormat);
    texture.colorSpace = SRGBColorSpace;
    texture.magFilter = LinearFilter;
    texture.needsUpdate = true;
    scene.background = texture;
    scene.fog = ambience.fog ? new Fog(ambience.fog.color, ambience.fog.near, ambience.fog.far) : null;
    return () => {
      scene.background = null;
      scene.fog = null;
      texture.dispose();
    };
  }, [scene, ambience]);
  return null;
}

/** Fireflies at dusk, sparkles at night, light pollen at dawn. */
export function Motes({
  ambience,
  extent,
  animate,
  economy,
}: {
  ambience: Ambience;
  extent: number;
  animate: boolean;
  economy: boolean;
}) {
  const motes = ambience.motes;
  const count = motes ? Math.round(motes.count * (economy ? 0.5 : 1)) : 0;
  const { geometry, base, phases } = useMemo(() => {
    const rng = createRng(20261219);
    const positions = new Float32Array(count * 3);
    const phase = new Float32Array(count);
    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (rng() - 0.5) * extent;
      positions[index * 3 + 1] = 0.4 + rng() * 1.8;
      positions[index * 3 + 2] = (rng() - 0.5) * extent;
      phase[index] = rng() * Math.PI * 2;
    }
    const built = new BufferGeometry();
    built.setAttribute("position", new BufferAttribute(positions.slice(), 3));
    return { geometry: built, base: positions, phases: phase };
  }, [count, extent]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const points = useRef<Points>(null);

  useFrame(({ clock, camera, gl }) => {
    if (!points.current || !motes) return;
    const material = points.current.material as PointsMaterial;
    material.size = pixelSize(motes.size, camera.zoom, gl.getPixelRatio());
    if (!animate) return;
    const time = clock.getElapsedTime();
    const attribute = points.current.geometry.getAttribute("position") as BufferAttribute;
    for (let index = 0; index < count; index += 1) {
      const phase = phases[index]!;
      attribute.setXYZ(
        index,
        base[index * 3]! + Math.sin(time * 0.3 + phase) * 0.35,
        base[index * 3 + 1]! + Math.sin(time * 0.7 + phase * 2) * 0.18,
        base[index * 3 + 2]! + Math.cos(time * 0.25 + phase) * 0.35,
      );
    }
    attribute.needsUpdate = true;
    material.opacity = 0.75 + Math.sin(time * 1.3) * 0.2;
  });

  if (!motes || count === 0) return null;
  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        map={getGlowTexture()}
        color={motes.color}
        size={1}
        sizeAttenuation={false}
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={AdditiveBlending}
        fog={false}
      />
    </points>
  );
}

/** Soft halos above rare objects and lanterns, at dusk and at night. */
export function Halos({
  ambience,
  positions,
  animate,
}: {
  ambience: Ambience;
  positions: [number, number, number][];
  animate: boolean;
}) {
  const geometry = useMemo(() => {
    const built = new BufferGeometry();
    built.setAttribute("position", new BufferAttribute(new Float32Array(positions.flat()), 3));
    return built;
  }, [positions]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const material = useRef<PointsMaterial>(null);
  useFrame(({ clock, camera, gl }) => {
    if (!material.current || !ambience.halo) return;
    material.current.size = pixelSize(0.95, camera.zoom, gl.getPixelRatio());
    if (!animate) return;
    material.current.opacity = ambience.halo.opacity * (0.8 + Math.sin(clock.getElapsedTime() * 0.9) * 0.2);
  });
  if (!ambience.halo || positions.length === 0) return null;
  return (
    <points geometry={geometry}>
      <pointsMaterial
        ref={material}
        map={getGlowTexture()}
        color={ambience.halo.color}
        size={1}
        sizeAttenuation={false}
        transparent
        opacity={ambience.halo.opacity}
        depthWrite={false}
        blending={AdditiveBlending}
        fog={false}
      />
    </points>
  );
}
