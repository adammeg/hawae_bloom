/* eslint-disable react-hooks/immutability -- react-three-fiber moves the camera by mutating it inside useFrame (its documented pattern), outside React rendering. */
/* eslint-disable react/no-unknown-property -- three.js props (position, args, attach…) are valid on react-three-fiber elements. */
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import type { OrthographicCamera } from "three";
import { GARDEN_OBJECTS_BY_SLUG } from "@/shared/catalog";
import { GRID_SIZE, growthStage, ZONES, zoneAt, type GardenState } from "@/shared/garden/engine";
import type { Ambience } from "./garden-ambience";
import { Halos, Motes, Sky } from "./garden-effects";
import { gardenGeometry, TERRAIN_MATERIAL, terrainGeometry } from "./garden-geometry";
import { GardenModel } from "./garden-models";

/**
 * Scene content shared by the native and web canvases: terrain by zone,
 * locked zones veiled in mist, objects, isometric camera with smooth rotation.
 */
export type SceneProps = {
  garden: GardenState;
  now: Date;
  selectedItemId: string | null;
  /** When set, free cells of open zones are highlighted and selectable. */
  placing: boolean;
  onSelectItem: (itemId: string) => void;
  onSelectCell: (x: number, z: number) => void;
  /** Camera angle in degrees (rotated by 45° steps) and zoom factor. */
  azimuth: number;
  zoom: number;
  economy: boolean;
  reduceMotion: boolean;
  /** Fairy-tale ambience of the current time of day. */
  ambience: Ambience;
};

const toWorld = (cell: number) => cell - (GRID_SIZE - 1) / 2;

function CameraRig({ azimuth, zoom, reduceMotion }: { azimuth: number; zoom: number; reduceMotion: boolean }) {
  const camera = useThree((state) => state.camera) as OrthographicCamera;
  const size = useThree((state) => state.size);
  const current = useRef({ azimuth, zoom });
  useFrame((_, delta) => {
    const target = { azimuth, zoom };
    const speed = reduceMotion ? 1 : Math.min(1, delta * 6);
    current.current.azimuth += (target.azimuth - current.current.azimuth) * speed;
    current.current.zoom += (target.zoom - current.current.zoom) * speed;
    const angle = (current.current.azimuth * Math.PI) / 180;
    camera.position.set(Math.sin(angle) * 20, 16, Math.cos(angle) * 20);
    camera.lookAt(0, 0, 0);
    camera.zoom = (Math.min(size.width, size.height) / 15) * current.current.zoom;
    camera.updateProjectionMatrix();
  });
  return null;
}

function Terrain({ garden, placing, onSelectCell }: Pick<SceneProps, "garden" | "placing" | "onSelectCell">) {
  const occupied = useMemo(() => new Set(garden.items.map((item) => `${item.x}:${item.z}`)), [garden.items]);
  const geometry = useMemo(() => {
    const tiles: { x: number; z: number; color: string }[] = [];
    for (let x = 0; x < GRID_SIZE; x += 1) {
      for (let z = 0; z < GRID_SIZE; z += 1) {
        const zone = zoneAt(x, z);
        if (!zone) continue;
        const open = garden.unlockedZones.includes(zone.id);
        const path = (garden.terrain.pathVariant + x + z) % 7 === 0 && zone.id === "meadow";
        const free = open && !occupied.has(`${x}:${z}`);
        const color =
          placing && free
            ? "#F4D6DA"
            : !open
              ? "#DDE2DE"
              : zone.id === "pond"
                ? "#BFE2DC"
                : path
                  ? garden.terrain.pathColor
                  : (x + z) % 2
                    ? garden.terrain.groundColor
                    : "#B9D8B0";
        tiles.push({ x: toWorld(x), z: toWorld(z), color });
      }
    }
    return terrainGeometry(tiles, { width: GRID_SIZE + 0.4, color: "#B9A58A" });
  }, [garden.unlockedZones, garden.terrain, occupied, placing]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group>
      <mesh
        geometry={geometry}
        material={TERRAIN_MATERIAL}
        onClick={(event) => {
          event.stopPropagation();
          // One mesh for the whole terrain: the clicked cell comes from the hit point.
          const x = Math.round(event.point.x + (GRID_SIZE - 1) / 2);
          const z = Math.round(event.point.z + (GRID_SIZE - 1) / 2);
          if (x < 0 || z < 0 || x >= GRID_SIZE || z >= GRID_SIZE) return;
          const zone = zoneAt(x, z);
          const free = zone && garden.unlockedZones.includes(zone.id) && !occupied.has(`${x}:${z}`);
          if (placing && free) onSelectCell(x, z);
        }}
      />
      {ZONES.filter((zone) => !garden.unlockedZones.includes(zone.id)).map((zone) => {
        const width = zone.x1 - zone.x0 + 1;
        const depth = zone.z1 - zone.z0 + 1;
        return (
          <mesh key={zone.id} position={[toWorld(zone.x0) + (width - 1) / 2, 0.35, toWorld(zone.z0) + (depth - 1) / 2]}>
            <boxGeometry args={[width, 0.7, depth]} />
            <meshStandardMaterial color="#FAF1F3" transparent opacity={0.32} />
          </mesh>
        );
      })}
    </group>
  );
}

export function GardenSceneContent(props: SceneProps) {
  const { garden, now, selectedItemId, onSelectItem, economy, ambience } = props;
  const animate = !props.reduceMotion && !economy;
  // Glowing and rare objects get a soft halo at dusk and at night.
  const halos = useMemo(() => {
    if (!ambience.halo) return [];
    return garden.items.flatMap((item): [number, number, number][] => {
      const object = GARDEN_OBJECTS_BY_SLUG.get(item.objectSlug);
      if (!object) return [];
      // Objects with their own light (lanterns, lamps, glowing plants) and the rarest ones.
      const { fit, glow } = gardenGeometry(object.shape, 1, 6);
      if (!glow && object.rarity !== "epic" && object.rarity !== "legendary") return [];
      return [
        [
          toWorld(item.x) + (glow ? glow.at[0] * fit : 0),
          (glow ? Math.max(glow.at[1], 0.3) : 0.45) * fit,
          toWorld(item.z),
        ],
      ];
    });
  }, [garden.items, ambience.halo]);
  const detail = economy ? 6 : 12;
  // Progressive loading: terrain first, then objects in small batches.
  const [visibleCount, setVisibleCount] = useState(0);
  useEffect(() => {
    if (visibleCount >= garden.items.length) return;
    const timer = setTimeout(() => setVisibleCount((count) => count + 6), economy ? 60 : 30);
    return () => clearTimeout(timer);
  }, [visibleCount, garden.items.length, economy]);

  return (
    <>
      <CameraRig azimuth={props.azimuth} zoom={props.zoom} reduceMotion={props.reduceMotion} />
      <Sky ambience={ambience} />
      <ambientLight intensity={ambience.ambient.intensity} color={ambience.ambient.color} />
      <directionalLight
        position={ambience.sun.position}
        intensity={ambience.sun.intensity}
        color={ambience.sun.color}
      />
      <hemisphereLight args={[ambience.hemisphere.sky, ambience.hemisphere.ground, ambience.hemisphere.intensity]} />
      <Motes ambience={ambience} extent={GRID_SIZE} animate={animate} economy={economy} />
      <Halos ambience={ambience} positions={halos} animate={animate} />
      <Terrain garden={garden} placing={props.placing} onSelectCell={props.onSelectCell} />
      {garden.items.slice(0, visibleCount).map((item) => {
        const object = GARDEN_OBJECTS_BY_SLUG.get(item.objectSlug);
        if (!object) return null;
        const stage = growthStage(item, object, now);
        const growth = object.growthStages > 1 ? 0.45 + (0.55 * stage) / (object.growthStages - 1) : 1;
        const selected = item.id === selectedItemId;
        return (
          <group
            key={item.id}
            position={[toWorld(item.x), 0, toWorld(item.z)]}
            rotation={[0, (item.rotation * Math.PI) / 180, 0]}
            onClick={(event) => {
              event.stopPropagation();
              onSelectItem(item.id);
            }}
          >
            {/* Each model is scaled to stay readable and within about one cell (see `fit`). */}
            <GardenModel shape={object.shape} growth={growth} detail={detail} glow={ambience.glow} />
            {selected ? (
              <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.38, 0.46, 24]} />
                <meshStandardMaterial color="#C9A84C" emissive="#C9A84C" emissiveIntensity={0.5} />
              </mesh>
            ) : null}
          </group>
        );
      })}
    </>
  );
}
