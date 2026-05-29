"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import CosmicBackground from "./CosmicBackground";

interface SceneProps {
  focusedPlanet: string | null;
  orbitSpeed: number;
  cameraPreset: string | null;
  showOrbits: boolean;
  showLabels: boolean;
  activeSection?: number;
}

export default function Scene({
  focusedPlanet,
  orbitSpeed,
  cameraPreset,
  showOrbits,
  showLabels,
  activeSection = 0
}: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 22, 42], fov: 48 }}
      style={{ width: "100%", height: "100%" }}
    >
      <Suspense fallback={null}>
        <CosmicBackground 
          focusedPlanet={focusedPlanet} 
          orbitSpeed={orbitSpeed} 
          cameraPreset={cameraPreset}
          showOrbits={showOrbits}
          showLabels={showLabels}
          activeSection={activeSection}
        />
      </Suspense>
    </Canvas>
  );
}
