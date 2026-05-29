"use client";

import { useState, useEffect } from "react";
import Preloader from "@/components/Preloader";
import HeroBackground from "@/components/HeroBackground";
import HeroOverlay from "@/components/HeroOverlay";
import AboutSection from "@/components/sections/AboutSection";
import DiagnosticsSection from "@/components/sections/DiagnosticsSection";
import WorkSection from "@/components/sections/WorkSection";

export default function Home() {
  const [focusedPlanet, setFocusedPlanet] = useState<string | null>(null);
  const [orbitSpeed] = useState<number>(2);
  const [cameraPreset, setCameraPreset] = useState<string | null>(null);
  const [showOrbits, setShowOrbits] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  
  // Track scroll position to trigger WebGL camera fly-to orbits
  const [activeSection, setActiveSection] = useState<number>(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY;
      const windowHeight = window.innerHeight;
      const scrollHeight = document.documentElement.scrollHeight;
      
      const maxScroll = scrollHeight - windowHeight;
      // If we are within 40px of the absolute bottom, force activeSection to 4 (Liaison/Contact Outro)
      if (maxScroll > 0 && scrollPos >= maxScroll - 40) {
        setActiveSection(4);
        return;
      }

      // Midpoint thresholds for each section to ensure smooth, responsive transitions
      const scrollRatio = scrollPos / windowHeight;
      let section = 0;
      if (scrollRatio < 0.5) {
        section = 0;
      } else if (scrollRatio < 1.5) {
        section = 1;
      } else if (scrollRatio < 2.5) {
        section = 2;
      } else if (scrollRatio < 3.5) {
        section = 3;
      } else {
        section = 4;
      }
      
      setActiveSection(section);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // When focusedPlanet changes, clear cameraPreset
  const handleSetFocusedPlanet = (planet: string | null) => {
    if (planet !== null) {
      setCameraPreset(null);
    }
    setFocusedPlanet(planet);
  };

  // When cameraPreset changes, clear focusedPlanet
  const handleSetCameraPreset = (preset: string | null) => {
    if (preset !== null) {
      setFocusedPlanet(null);
    }
    setCameraPreset(preset);
  };

  return (
    <main className="min-h-screen bg-transparent text-text-light relative z-10 pointer-events-none">
      {/* Cinematic Scatter & Slow Reveal Preloader */}
      <Preloader />

      {/* 100% Realistic Deep Space Background */}
      <HeroBackground 
        focusedPlanet={focusedPlanet} 
        orbitSpeed={orbitSpeed} 
        cameraPreset={cameraPreset}
        showOrbits={showOrbits}
        showLabels={showLabels}
        activeSection={activeSection}
      />

      {/* Premium Portfolio Overlay / HUD */}
      <HeroOverlay 
        focusedPlanet={focusedPlanet} 
        setFocusedPlanet={handleSetFocusedPlanet} 
        cameraPreset={cameraPreset}
        setCameraPreset={handleSetCameraPreset}
        showOrbits={showOrbits}
        setShowOrbits={setShowOrbits}
        showLabels={showLabels}
        setShowLabels={setShowLabels}
        activeSection={activeSection}
      />

      {/* ========================================================== */}
      {/* FIVE SCROLL SECTIONS (HERO, ABOUT, DIAGNOSTICS, WORK, CONTACT) */}
      {/* ========================================================== */}
      <div className="relative z-10 w-full pointer-events-none">
        {/* SECTION 0: HERO (Star Map HUD) */}
        <section className="h-screen w-full relative flex flex-col justify-end p-12 sm:p-20 pointer-events-none">
          {/* Kept empty to let the main hero selectors shine */}
        </section>

        {/* SECTION 1: ABOUT (Solar Core Philosophy) */}
        <AboutSection />

        {/* SECTION 2: DIAGNOSTICS (Tech Stack Radar) */}
        <DiagnosticsSection />


        {/* SECTION 3: REPERTOIRE (Proyek Stations) */}
        <WorkSection />

        {/* SPACER BETWEEN STATION 03 AND STATION 04 */}
        <div className="h-[20vh] sm:h-[30vh] w-full pointer-events-none" />

        {/* SECTION 4: LIAISON (Contact Console) */}
        <section id="contact" className="h-screen w-full relative flex items-center justify-center p-12 sm:p-20 pointer-events-none">
          <div className="max-w-md pointer-events-auto bg-neutral-950/60 backdrop-blur-md border border-cyan-400/20 p-6 rounded-[2px] text-center shadow-[0_0_15px_rgba(34,211,238,0.03)] opacity-70">
            <span className="text-[9px] text-cyan-400 font-mono font-bold tracking-[0.3em] uppercase">
              STATION // 04
            </span>
            <h2 className="text-xl text-white font-extrabold tracking-widest mt-1 uppercase">
              LIAISON
            </h2>
            <p className="text-[10px] text-neutral-400 mt-2 font-mono leading-relaxed">
              [ SPACE OUTRO PERSPECTIVE // COMMUNICATIONS RECEIVER ACTIVE ]
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
