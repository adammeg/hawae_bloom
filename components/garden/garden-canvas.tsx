/* eslint-disable react/no-unknown-property -- three.js props are valid on react-three-fiber elements. */
import { Canvas } from "@react-three/fiber";
import { GardenSceneContent, type SceneProps } from "./garden-scene";

/** Web canvas (WebGL). The native version lives in garden-canvas.native.tsx. */
export function GardenCanvas(props: SceneProps) {
  return (
    <Canvas
      orthographic
      camera={{ position: [20, 16, 20], zoom: 30, near: 0.1, far: 200 }}
      dpr={props.economy ? 1 : [1, 2]}
      gl={{ antialias: !props.economy, powerPreference: props.economy ? "low-power" : "default" }}
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#F7F5F0"]} />
      <GardenSceneContent {...props} />
    </Canvas>
  );
}

export function isThreeDSupported(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
