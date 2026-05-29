"use client";

import { useEffect, useState } from "react";
import Scene from "./webgl/Scene";

interface HeroBackgroundProps {
  focusedPlanet: string | null;
  orbitSpeed: number;
  cameraPreset: string | null;
  showOrbits: boolean;
  showLabels: boolean;
  activeSection?: number;
}

export default function HeroBackground({
  focusedPlanet,
  orbitSpeed,
  cameraPreset,
  showOrbits,
  showLabels,
  activeSection = 0
}: HeroBackgroundProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      setIsMounted(true);
    });
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <div
      className="fixed top-0 left-0 w-screen h-screen overflow-hidden bg-black"
      style={{ zIndex: 0 }}
    >
      {/* CELESTIAL WEBGL SPACE DOME */}
      {isMounted && (
        <Scene 
          focusedPlanet={focusedPlanet} 
          orbitSpeed={orbitSpeed} 
          cameraPreset={cameraPreset}
          showOrbits={showOrbits}
          showLabels={showLabels}
          activeSection={activeSection}
        />
      )}
    </div>
  );
}
