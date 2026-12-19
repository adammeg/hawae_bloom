/* eslint-disable react/no-unknown-property -- three.js props are valid on react-three-fiber elements. */
import { Canvas } from "@react-three/fiber/native";
import { GardenSceneContent, type SceneProps } from "./garden-scene";

/** Native canvas (expo-gl). Requires a development build (not Expo Go limitations-free). */
export function GardenCanvas(props: SceneProps) {
  return (
    <Canvas orthographic camera={{ position: [20, 16, 20], zoom: 30, near: 0.1, far: 200 }} style={{ flex: 1 }}>
      <color attach="background" args={["#F7F5F0"]} />
      <GardenSceneContent {...props} />
    </Canvas>
  );
}

export function isThreeDSupported(): boolean {
  return true;
}
