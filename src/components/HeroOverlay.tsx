"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

interface HeroOverlayProps {
  focusedPlanet: string | null;
  setFocusedPlanet: (name: string | null) => void;
  cameraPreset: string | null;
  setCameraPreset: (preset: string | null) => void;
  showOrbits: boolean;
  setShowOrbits: (show: boolean) => void;
  showLabels: boolean;
  setShowLabels: (show: boolean) => void;
  activeSection?: number;
}

interface PlanetFact {
  tipe: string;
  jarak: string;
  suhu: string;
  satelit: number | string;
  periode: string;
  diameter: string;
  gravitasi: string;
}

const PLANET_FACTS: Record<string, PlanetFact> = {
  Merkurius: {
    tipe: "Planet Kebumian (Terrestrial)",
    jarak: "0.39 AU",
    suhu: "167°C",
    satelit: 0,
    periode: "88 Hari",
    diameter: "4.879 km",
    gravitasi: "3.70 m/s²"
  },
  Venus: {
    tipe: "Planet Kebumian (Terrestrial)",
    jarak: "0.72 AU",
    suhu: "464°C",
    satelit: 0,
    periode: "225 Hari",
    diameter: "12.104 km",
    gravitasi: "8.87 m/s²"
  },
  Bumi: {
    tipe: "Planet Kebumian (Terrestrial)",
    jarak: "1.00 AU",
    suhu: "15°C",
    satelit: 1,
    periode: "365 Hari",
    diameter: "12.742 km",
    gravitasi: "9.81 m/s²"
  },
  Mars: {
    tipe: "Planet Kebumian (Terrestrial)",
    jarak: "1.52 AU",
    suhu: "-62°C",
    satelit: 2,
    periode: "687 Hari",
    diameter: "6.779 km",
    gravitasi: "3.71 m/s²"
  },
  Yupiter: {
    tipe: "Raksasa Gas (Gas Giant)",
    jarak: "5.20 AU",
    suhu: "-108°C",
    satelit: 95,
    periode: "12 Tahun",
    diameter: "139.820 km",
    gravitasi: "24.79 m/s²"
  },
  Saturnus: {
    tipe: "Raksasa Gas (Gas Giant)",
    jarak: "9.58 AU",
    suhu: "-139°C",
    satelit: 146,
    periode: "29 Tahun",
    diameter: "116.460 km",
    gravitasi: "10.44 m/s²"
  },
  Uranus: {
    tipe: "Raksasa Es (Ice Giant)",
    jarak: "19.20 AU",
    suhu: "-197°C",
    satelit: 28,
    periode: "84 Tahun",
    diameter: "50.724 km",
    gravitasi: "8.69 m/s²"
  },
  Neptunus: {
    tipe: "Raksasa Es (Ice Giant)",
    jarak: "30.05 AU",
    suhu: "-201°C",
    satelit: 16,
    periode: "165 Tahun",
    diameter: "49.244 km",
    gravitasi: "11.15 m/s²"
  },
  Matahari: {
    tipe: "Bintang Deret Utama (G2V)",
    jarak: "0.00 AU (Pusat)",
    suhu: "5.500°C (Permukaan)",
    satelit: "8 Planet",
    periode: "25 Hari (Rotasi)",
    diameter: "1.392.700 km",
    gravitasi: "274.00 m/s²"
  }
};


export default function HeroOverlay({
  focusedPlanet,
  setFocusedPlanet,
  cameraPreset,
  setCameraPreset,
  showOrbits,
  setShowOrbits,
  showLabels,
  setShowLabels,
  activeSection = 0
}: HeroOverlayProps) {
  const [timeStr, setTimeStr] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Synchronize and auto-close mobile cockpit menu when scrolled away from Hero.
  // Using React standard rendering state adjustment pattern for high-performance and no cascading paint.
  const [prevActiveSection, setPrevActiveSection] = useState(activeSection);
  if (activeSection !== prevActiveSection) {
    setPrevActiveSection(activeSection);
    if (activeSection > 0) {
      setMobileMenuOpen(false);
    }
  }

  useEffect(() => {
    // Only instantiate on client-side
    const audio = new Audio("/ambient.mp3");
    audio.loop = true;
    audio.volume = 0; // Starts silent for soft fade-in
    audioRef.current = audio;

    return () => {
      audio.pause();
    };
  }, []);

  const toggleSound = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      // Smooth Fade-out
      let volume = audio.volume;
      const fadeOut = setInterval(() => {
        if (volume > 0.02) {
          volume -= 0.02;
          audio.volume = Math.max(volume, 0);
        } else {
          clearInterval(fadeOut);
          audio.volume = 0;
          audio.pause();
          setIsPlaying(false);
        }
      }, 20);
    } else {
      // Play & Smooth Fade-in
      audio.play().then(() => {
        setIsPlaying(true);
        let volume = 0;
        audio.volume = 0;
        const fadeIn = setInterval(() => {
          if (volume < 0.28) {
            volume += 0.015;
            audio.volume = Math.min(volume, 0.28);
          } else {
            clearInterval(fadeIn);
            audio.volume = 0.28;
          }
        }, 30);
      }).catch(err => {
        console.error("Audio playback failed due to user-interaction policy:", err);
      });
    }
  };

  // Live clock simulation
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };
      setTimeStr(new Intl.DateTimeFormat("en-US", options).format(now));
    };

    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);


  const activeFacts = focusedPlanet ? PLANET_FACTS[focusedPlanet] : null;

  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none select-none z-20 flex flex-col justify-between p-6 sm:p-10 font-mono">
      
      {/* ==================== TOP TELEMETRY BAR ==================== */}
      <div className="flex justify-between items-start w-full pointer-events-none relative z-30">
        {/* Left Column (25% Width): Knight Logo */}
        <div className="w-1/4 flex justify-start min-h-[80px] sm:min-h-[128px] pointer-events-auto">
          <AnimatePresence>
            {activeSection === 0 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex items-center transition-transform duration-300 hover:scale-105 cursor-pointer"
                onClick={() => setFocusedPlanet(null)}
              >
                <Image
                  src="/logo.png"
                  alt="Knight Logo"
                  width={128}
                  height={128}
                  className="w-20 h-20 sm:w-32 sm:h-32 object-contain brightness-200 drop-shadow-[0_0_16px_rgba(255,255,255,0.35)]"
                  priority
                  unoptimized
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Center Column (50% Width): Minimalist Horizontal Menu (Desktop Only, Centered) */}
        <div className="hidden md:flex justify-center w-2/4 pt-8 select-none min-h-[50px] pointer-events-auto">
          <AnimatePresence>
            {activeSection === 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex gap-12 lg:gap-16 text-[10px] sm:text-[11px] font-bold tracking-[0.25em] uppercase"
              >
                <button
                  onClick={() => document.getElementById("work")?.scrollIntoView({ behavior: "smooth" })}
                  className="text-neutral-400 hover:text-white transition-colors duration-300 relative pb-0.5 group cursor-pointer"
                >
                  WORK
                  <span className="absolute bottom-0 left-0 w-full h-[1px] bg-white scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center" />
                </button>
                <button
                  onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}
                  className="text-neutral-400 hover:text-white transition-colors duration-300 relative pb-0.5 group cursor-pointer"
                >
                  ABOUT
                  <span className="absolute bottom-0 left-0 w-full h-[1px] bg-white scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center" />
                </button>
                <button
                  onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
                  className="text-neutral-400 hover:text-white transition-colors duration-300 relative pb-0.5 group cursor-pointer"
                >
                  CONTACT
                  <span className="absolute bottom-0 left-0 w-full h-[1px] bg-white scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column (25% Width): Mobile Navigation Toggle & Digital Clock */}
        <div className="w-1/4 flex justify-end items-center gap-4 sm:gap-6 pt-2 md:pt-8 min-h-[50px] pointer-events-auto">
          {/* Mobile Menu Cockpit Toggle */}
          <AnimatePresence>
            {activeSection === 0 && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25 }}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden px-3 py-1.5 border border-white/10 bg-neutral-950/60 backdrop-blur-md rounded-[1px] text-[8px] sm:text-[9px] font-bold tracking-widest text-cyan-300 active:scale-95 transition-all duration-300 hover:border-cyan-400/40 hover:text-white cursor-pointer"
              >
                NAV COCKPIT [ {mobileMenuOpen ? "CLOSE" : "OPEN"} ]
              </motion.button>
            )}
          </AnimatePresence>

          {/* Telemetry Clock */}
          <AnimatePresence>
            {activeSection === 0 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col items-end gap-1 text-[10px] tracking-widest text-neutral-400 select-none"
              >
                <div className="px-3 py-1 border border-cyan-400/20 text-cyan-300 font-semibold bg-neutral-950/45 backdrop-blur-md rounded-[1px] text-[10px] tracking-widest shadow-[0_0_8px_rgba(34,211,238,0.05)]">
                  {timeStr || "00:00:00"}
                </div>
                <div className="text-[7.5px] text-neutral-500 tracking-[0.2em] uppercase leading-none text-right">
                  SYSTEM TIME WIB
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Menu Drawer Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="absolute top-16 left-0 right-0 p-6 border border-white/10 bg-neutral-950/90 backdrop-blur-xl rounded-[2px] z-50 flex flex-col gap-6 md:hidden pointer-events-auto shadow-[0_10px_35px_rgba(0,0,0,0.85)] font-mono"
            >
              <div className="flex flex-col gap-4 text-[10px] sm:text-[11px] tracking-[0.2em] font-bold">
                <button
                  onClick={() => {
                    document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
                    setMobileMenuOpen(false);
                  }}
                  className="text-neutral-400 hover:text-white transition-colors w-fit pb-1.5 text-left cursor-pointer border-b border-white/10 hover:border-white"
                >
                  WORK
                </button>
                <button
                  onClick={() => {
                    document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
                    setMobileMenuOpen(false);
                  }}
                  className="text-neutral-400 hover:text-white transition-colors w-fit pb-1.5 text-left cursor-pointer border-b border-white/10 hover:border-white"
                >
                  ABOUT
                </button>
                <button
                  onClick={() => {
                    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                    setMobileMenuOpen(false);
                  }}
                  className="text-neutral-400 hover:text-white transition-colors w-fit pb-1.5 text-left cursor-pointer border-b border-white/10 hover:border-white"
                >
                  CONTACT
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ==================== CENTER BODY LAYER (TELEMETRY SLIDE & CROSSHAIR) ==================== */}
      <div className="flex justify-between items-center w-full h-[65%] my-auto">
        
        {/* Left Side: Sliding Telemetry Facts Card */}
        <div className="h-full flex items-center z-30 pointer-events-none">
          <AnimatePresence mode="wait">
            {focusedPlanet && activeFacts && (
              <motion.div
                initial={{ x: -120, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -120, opacity: 0 }}
                transition={{ duration: 0.5, ease: "anticipate" }}
                className="relative w-[280px] sm:w-[320px] p-6 border border-white/10 bg-neutral-950/65 backdrop-blur-lg rounded-[2px] flex flex-col gap-5 text-neutral-300 select-text pointer-events-auto"
              >
                {/* Notched sci-fi corners */}
                <span className="absolute top-[-1px] left-[-1px] w-[5px] h-[5px] bg-white" />
                <span className="absolute top-[-1px] right-[-1px] w-[5px] h-[5px] bg-white/20" />
                <span className="absolute bottom-[-1px] left-[-1px] w-[5px] h-[5px] bg-white/20" />
                <span className="absolute bottom-[-1px] right-[-1px] w-[5px] h-[5px] bg-white" />

                {/* Telemetry Header */}
                <div className="flex flex-col gap-1 border-b border-white/10 pb-3">
                  <span className="text-[8px] text-neutral-500 tracking-[0.3em] uppercase">
                    OBJECT TELEMETRY DATA
                  </span>
                  <span className="text-xl text-white font-extrabold tracking-widest uppercase">
                    {focusedPlanet}
                  </span>
                </div>

                {/* Data Grid list */}
                <div className="flex flex-col gap-3.5 text-[10px] sm:text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-500 tracking-wider">KLASIFIKASI</span>
                    <span className="text-white font-semibold text-right max-w-[150px] leading-tight text-[10px]">
                      {activeFacts.tipe}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-white/5 pt-2.5">
                    <span className="text-neutral-500 tracking-wider">JARAK KE MATAHARI</span>
                    <span className="text-white font-semibold">{activeFacts.jarak}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-white/5 pt-2.5">
                    <span className="text-neutral-500 tracking-wider">DIAMETER EKUATOR</span>
                    <span className="text-white font-semibold">{activeFacts.diameter}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-white/5 pt-2.5">
                    <span className="text-neutral-500 tracking-wider">PERIODE ORBIT</span>
                    <span className="text-white font-semibold">{activeFacts.periode}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-white/5 pt-2.5">
                    <span className="text-neutral-500 tracking-wider">GRAVITASI</span>
                    <span className="text-white font-semibold">{activeFacts.gravitasi}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-white/5 pt-2.5">
                    <span className="text-neutral-500 tracking-wider">SUHU RATA-RATA</span>
                    <span className="text-white font-semibold text-amber-400">{activeFacts.suhu}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-white/5 pt-2.5">
                    <span className="text-neutral-500 tracking-wider">SATELIT ALAMI</span>
                    <span className="text-white font-semibold">{activeFacts.satelit} Moons</span>
                  </div>
                </div>

                {/* Reset Navigation Trigger button */}
                <button
                  onClick={() => setFocusedPlanet(null)}
                  className="mt-2 w-full py-2.5 bg-neutral-900 border border-white/10 text-white text-[10px] tracking-[0.2em] font-bold uppercase transition-all duration-300 hover:bg-white hover:text-black hover:border-white active:scale-97 cursor-pointer text-center"
                >
                  RESET CAMERA VIEW
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>


      </div>

      {/* ==================== BOTTOM INTERACTIVE CONTROLS ==================== */}
      <AnimatePresence>
        {activeSection === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 35 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex flex-col w-full pointer-events-auto mt-auto gap-6"
          >
            {/* Centered Name Branding (Opsi A - Majestic Cinematic Scale) */}
            <div className="flex flex-col items-center justify-center text-center select-none font-mono">
              <span className="text-[18px] sm:text-[26px] font-black text-white tracking-[0.3em] uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.35)] leading-none pl-[0.3em]">
                KIMY EKA ARDIANSYAH
              </span>
              <span className="text-[9px] sm:text-[11px] text-neutral-400 tracking-[0.4em] uppercase mt-3.5 font-bold leading-none pl-[0.4em]">
                NAVIGATING CODE & DESIGN BEYOND
              </span>
            </div>

            {/* Navigation Speed, Toggles, Presets & Quick Controls */}
            <div className="flex flex-wrap gap-4 items-center justify-between w-full border-t border-white/10 pt-5">
              {/* Orbits & Labels Toggles */}
              <div className="flex items-center gap-2 bg-neutral-950/45 border border-white/10 px-2.5 py-1.5 sm:px-3 sm:py-2 backdrop-blur-md rounded-[1px]">
                <button
                  onClick={() => setShowOrbits(!showOrbits)}
                  className={`px-2.5 py-0.5 text-[8px] sm:text-[9px] font-bold tracking-widest rounded-[1px] transition-all cursor-pointer border ${
                    showOrbits
                      ? "bg-cyan-400/25 text-cyan-300 border-cyan-400/40 shadow-[0_0_8px_rgba(34,211,238,0.15)]"
                      : "text-neutral-500 border-transparent hover:text-white"
                  }`}
                >
                  ORBITS: {showOrbits ? "ON" : "OFF"}
                </button>
                <button
                  onClick={() => setShowLabels(!showLabels)}
                  className={`px-2.5 py-0.5 text-[8px] sm:text-[9px] font-bold tracking-widest rounded-[1px] transition-all cursor-pointer border ${
                    showLabels
                      ? "bg-cyan-400/25 text-cyan-300 border-cyan-400/40 shadow-[0_0_8px_rgba(34,211,238,0.15)]"
                      : "text-neutral-500 border-transparent hover:text-white"
                  }`}
                >
                  LABELS: {showLabels ? "ON" : "OFF"}
                </button>
              </div>

              {/* Camera View Presets */}
              <div className="flex items-center gap-2 bg-neutral-950/45 border border-white/10 px-2.5 py-1.5 sm:px-3 sm:py-2 backdrop-blur-md rounded-[1px]">
                {[
                  { val: "inner", label: "INNER" },
                  { val: "outer", label: "OUTER" },
                  { val: "full", label: "FULL" }
                ].map((preset) => {
                  const isSelected = cameraPreset === preset.val;
                  return (
                    <button
                      key={preset.val}
                      onClick={() => setCameraPreset(isSelected ? null : preset.val)}
                      className={`px-2 py-0.5 text-[8px] sm:text-[9px] font-bold tracking-widest rounded-[1px] transition-all cursor-pointer ${
                        isSelected
                          ? "bg-cyan-400 text-black shadow-[0_0_8px_rgba(34,211,238,0.3)]"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {activeSection > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 80, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 80, x: "-50%" }}
            transition={{ type: "spring", stiffness: 120, damping: 15 }}
            className="fixed bottom-8 left-1/2 z-40 grid grid-cols-3 gap-1 w-[200px] sm:w-[220px] pointer-events-auto select-none font-sans"
          >
            {/* 1. LEFT PANEL: Chess Knight Logo Box */}
            <motion.button
              whileHover="hover"
              whileTap={{ scale: 0.95 }}
              variants={{
                hover: { scale: 1.05, y: -2 }
              }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="h-8 w-full flex items-center justify-center bg-cyan-950/45 backdrop-blur-md border border-cyan-500/30 rounded-[4px] cursor-pointer shadow-[0_0_12px_rgba(34,211,238,0.15)] transition-colors duration-300 hover:bg-cyan-900/40 hover:border-cyan-400 group relative overflow-hidden"
            >
              {/* Rotating HUD compass/radar dial */}
              <motion.div
                variants={{
                  hover: { rotate: 180, scale: 1.2, opacity: 0.65 }
                }}
                initial={{ rotate: 0, scale: 0.8, opacity: 0 }}
                transition={{ type: "spring", stiffness: 120, damping: 14 }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 border-dashed border-cyan-300 rounded-full flex items-center justify-center pointer-events-none drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]"
              >
                <div className="w-10 h-10 border border-cyan-200/50 rounded-full border-t-transparent border-b-transparent animate-[spin_6s_linear_infinite]" />
              </motion.div>

              <Image
                src="/logo.png"
                alt="Knight Logo"
                width={26}
                height={26}
                className="w-[26px] h-[26px] object-contain brightness-200 transition-transform duration-300 group-hover:scale-105 z-10"
                unoptimized
              />
            </motion.button>

            {/* 2. MIDDLE PANEL: Directory Selector */}
            <div className="relative w-full">
              <motion.button
                whileHover="hover"
                whileTap={{ scale: 0.95 }}
                variants={{
                  hover: { scale: 1.05, y: -2 }
                }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                onClick={() => setDirectoryOpen(!directoryOpen)}
                className={`h-8 w-full flex items-center justify-between px-2 bg-cyan-950/45 backdrop-blur-md border border-cyan-500/30 rounded-[4px] cursor-pointer shadow-[0_0_12px_rgba(34,211,238,0.15)] transition-colors duration-300 relative group overflow-hidden ${
                  directoryOpen ? "bg-cyan-900/60 border-cyan-400" : "hover:bg-cyan-900/40 hover:border-cyan-400/60"
                }`}
              >
                {/* Rotating HUD compass/radar dial */}
                <motion.div
                  variants={{
                    hover: { rotate: 180, scale: 1.2, opacity: 0.65 }
                  }}
                  initial={{ rotate: 0, scale: 0.8, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 120, damping: 14 }}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 border-dashed border-cyan-300 rounded-full flex items-center justify-center pointer-events-none drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]"
                >
                  <div className="w-10 h-10 border border-cyan-200/50 rounded-full border-t-transparent border-b-transparent animate-[spin_6s_linear_infinite]" />
                </motion.div>

                {/* Micro-accents: 4 hollow square corners */}
                <span className="absolute top-0.5 left-0.5 w-0.5 h-0.5 border border-cyan-400/50 bg-transparent z-10" />
                <span className="absolute top-0.5 right-0.5 w-0.5 h-0.5 border border-cyan-400/50 bg-transparent z-10" />
                <span className="absolute bottom-0.5 left-0.5 w-0.5 h-0.5 border border-cyan-400/50 bg-transparent z-10" />
                <span className="absolute bottom-0.5 right-0.5 w-0.5 h-0.5 border border-cyan-400/50 bg-transparent z-10" />

                <span className={`text-[8px] sm:text-[9px] font-bold tracking-[0.05em] uppercase transition-colors z-10 ${
                  directoryOpen ? "text-white" : "text-cyan-300 group-hover:text-white"
                }`}>
                  Directory
                </span>
                
                {/* Directory button icon toggle (hamburger ＝ to close ✕) */}
                <div className="flex flex-col justify-center items-center w-3 h-3 relative z-10">
                  {directoryOpen ? (
                    // Thin modern Close cross icon
                    <div className="w-3 h-3 flex items-center justify-center relative">
                      <span className="absolute w-3 h-[1px] bg-white rounded-full transform rotate-45" />
                      <span className="absolute w-3 h-[1px] bg-white rounded-full transform -rotate-45" />
                    </div>
                  ) : (
                    // Double lines burger icon
                    <div className="flex flex-col gap-0.5 items-end w-3">
                      <span className="w-3 h-[1px] bg-cyan-300 group-hover:bg-white rounded-full transition-colors" />
                      <span className="w-2.5 h-[1px] bg-cyan-300 group-hover:bg-white rounded-full transition-all group-hover:w-3" />
                    </div>
                  )}
                </div>
              </motion.button>

              {/* Directory Navigation Overlay Drawer (3x3 Crimson Grid) */}
              <AnimatePresence>
                {directoryOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: -4, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.98 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-[200px] sm:w-[220px] grid grid-cols-3 gap-1 z-50 font-sans pointer-events-auto"
                  >
                    {/* Row 1, Card 1: For Agencies */}
                    <motion.button
                      whileHover="hover"
                      whileTap={{ scale: 0.95 }}
                      variants={{
                        hover: { scale: 1.02 }
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      onClick={() => {
                        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                        setDirectoryOpen(false);
                      }}
                      className="aspect-square bg-neutral-950/85 backdrop-blur-md hover:bg-cyan-950/60 border border-cyan-500/30 hover:border-cyan-400 rounded-[4px] p-1.5 flex flex-col justify-between items-start text-cyan-300 hover:text-white text-[7.5px] sm:text-[8.5px] font-bold leading-tight cursor-pointer transition-colors duration-300 text-left relative shadow-[0_0_12px_rgba(34,211,238,0.08)] overflow-hidden"
                    >
                      {/* Rotating HUD compass/radar dial */}
                      <motion.div
                        variants={{
                          hover: { rotate: 180, scale: 1.2, opacity: 0.65 }
                        }}
                        initial={{ rotate: 0, scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 120, damping: 14 }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 border-dashed border-cyan-300 rounded-full flex items-center justify-center pointer-events-none drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]"
                      >
                        <div className="w-10 h-10 border border-cyan-200/50 rounded-full border-t-transparent border-b-transparent animate-[spin_6s_linear_infinite]" />
                      </motion.div>

                      <span className="z-10">For Agencies</span>
                    </motion.button>

                    {/* Row 1, Card 2: For Brands */}
                    <motion.button
                      whileHover="hover"
                      whileTap={{ scale: 0.95 }}
                      variants={{
                        hover: { scale: 1.02 }
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      onClick={() => {
                        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                        setDirectoryOpen(false);
                      }}
                      className="aspect-square bg-neutral-950/85 backdrop-blur-md hover:bg-cyan-950/60 border border-cyan-500/30 hover:border-cyan-400 rounded-[4px] p-1.5 flex flex-col justify-between items-start text-cyan-300 hover:text-white text-[7.5px] sm:text-[8.5px] font-bold leading-tight cursor-pointer transition-colors duration-300 text-left relative shadow-[0_0_12px_rgba(34,211,238,0.08)] overflow-hidden"
                    >
                      {/* Rotating HUD compass/radar dial */}
                      <motion.div
                        variants={{
                          hover: { rotate: 180, scale: 1.2, opacity: 0.65 }
                        }}
                        initial={{ rotate: 0, scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 120, damping: 14 }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 border-dashed border-cyan-300 rounded-full flex items-center justify-center pointer-events-none drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]"
                      >
                        <div className="w-10 h-10 border border-cyan-200/50 rounded-full border-t-transparent border-b-transparent animate-[spin_6s_linear_infinite]" />
                      </motion.div>

                      <span className="z-10">For Brands</span>
                    </motion.button>

                    {/* Row 1, Card 3: Diagnostics */}
                    <motion.button
                      whileHover="hover"
                      whileTap={{ scale: 0.95 }}
                      variants={{
                        hover: { scale: 1.02 }
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      onClick={() => {
                        document.getElementById("diagnostics")?.scrollIntoView({ behavior: "smooth" });
                        setDirectoryOpen(false);
                      }}
                      className="aspect-square bg-neutral-950/85 backdrop-blur-md hover:bg-cyan-950/60 border border-cyan-500/30 hover:border-cyan-400 rounded-[4px] p-1.5 flex flex-col justify-between items-start text-cyan-300 hover:text-white text-[7.5px] sm:text-[8.5px] font-bold leading-tight cursor-pointer transition-colors duration-300 text-left relative shadow-[0_0_12px_rgba(34,211,238,0.08)] overflow-hidden"
                    >
                      {/* Rotating HUD compass/radar dial */}
                      <motion.div
                        variants={{
                          hover: { rotate: 180, scale: 1.2, opacity: 0.65 }
                        }}
                        initial={{ rotate: 0, scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 120, damping: 14 }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 border-dashed border-cyan-300 rounded-full flex items-center justify-center pointer-events-none drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]"
                      >
                        <div className="w-10 h-10 border border-cyan-200/50 rounded-full border-t-transparent border-b-transparent animate-[spin_6s_linear_infinite]" />
                      </motion.div>

                      <span className="z-10">Diagnostics</span>
                    </motion.button>

                    {/* Row 2, Card 4: Works */}
                    <motion.button
                      whileHover="hover"
                      whileTap={{ scale: 0.95 }}
                      variants={{
                        hover: { scale: 1.02 }
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      onClick={() => {
                        document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
                        setDirectoryOpen(false);
                      }}
                      className="aspect-square bg-neutral-950/85 backdrop-blur-md hover:bg-cyan-950/60 border border-cyan-500/30 hover:border-cyan-400 rounded-[4px] p-1.5 flex flex-col justify-between items-start text-cyan-300 hover:text-white text-[7.5px] sm:text-[8.5px] font-bold leading-tight cursor-pointer transition-colors duration-300 text-left relative shadow-[0_0_12px_rgba(34,211,238,0.08)] overflow-hidden"
                    >
                      {/* Rotating HUD compass/radar dial */}
                      <motion.div
                        variants={{
                          hover: { rotate: 180, scale: 1.2, opacity: 0.65 }
                        }}
                        initial={{ rotate: 0, scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 120, damping: 14 }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 border-dashed border-cyan-300 rounded-full flex items-center justify-center pointer-events-none drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]"
                      >
                        <div className="w-10 h-10 border border-cyan-200/50 rounded-full border-t-transparent border-b-transparent animate-[spin_6s_linear_infinite]" />
                      </motion.div>

                      <span className="z-10">Works</span>
                    </motion.button>

                    {/* Row 2, Card 5: Insights */}
                    <motion.button
                      whileHover="hover"
                      whileTap={{ scale: 0.95 }}
                      variants={{
                        hover: { scale: 1.02 }
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      onClick={() => {
                        document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
                        setDirectoryOpen(false);
                      }}
                      className="aspect-square bg-neutral-950/85 backdrop-blur-md hover:bg-cyan-950/60 border border-cyan-500/30 hover:border-cyan-400 rounded-[4px] p-1.5 flex flex-col justify-between items-start text-cyan-300 hover:text-white text-[7.5px] sm:text-[8.5px] font-bold leading-tight cursor-pointer transition-colors duration-300 text-left relative shadow-[0_0_12px_rgba(34,211,238,0.08)] overflow-hidden"
                    >
                      {/* Rotating HUD compass/radar dial */}
                      <motion.div
                        variants={{
                          hover: { rotate: 180, scale: 1.2, opacity: 0.65 }
                        }}
                        initial={{ rotate: 0, scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 120, damping: 14 }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 border-dashed border-cyan-300 rounded-full flex items-center justify-center pointer-events-none drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]"
                      >
                        <div className="w-10 h-10 border border-cyan-200/50 rounded-full border-t-transparent border-b-transparent animate-[spin_6s_linear_infinite]" />
                      </motion.div>

                      <span className="z-10">Insights</span>
                    </motion.button>

                    {/* Row 2, Card 6: About */}
                    <motion.button
                      whileHover="hover"
                      whileTap={{ scale: 0.95 }}
                      variants={{
                        hover: { scale: 1.02 }
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      onClick={() => {
                        document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
                        setDirectoryOpen(false);
                      }}
                      className="aspect-square bg-neutral-950/85 backdrop-blur-md hover:bg-cyan-950/60 border border-cyan-500/30 hover:border-cyan-400 rounded-[4px] p-2 flex flex-col justify-between items-start text-cyan-300 hover:text-white text-[7.5px] sm:text-[8.5px] font-bold leading-tight cursor-pointer transition-colors duration-300 text-left relative shadow-[0_0_12px_rgba(34,211,238,0.08)] overflow-hidden"
                    >
                      {/* Rotating HUD compass/radar dial */}
                      <motion.div
                        variants={{
                          hover: { rotate: 180, scale: 1.2, opacity: 0.65 }
                        }}
                        initial={{ rotate: 0, scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 120, damping: 14 }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 border-dashed border-cyan-300 rounded-full flex items-center justify-center pointer-events-none drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]"
                      >
                        <div className="w-10 h-10 border border-cyan-200/50 rounded-full border-t-transparent border-b-transparent animate-[spin_6s_linear_infinite]" />
                      </motion.div>

                      <span className="z-10">About</span>
                    </motion.button>

                    {/* Row 3, Card 7: Contact */}
                    <motion.button
                      whileHover="hover"
                      whileTap={{ scale: 0.95 }}
                      variants={{
                        hover: { scale: 1.02 }
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      onClick={() => {
                        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                        setDirectoryOpen(false);
                      }}
                      className="aspect-square bg-neutral-950/85 backdrop-blur-md hover:bg-cyan-950/60 border border-cyan-500/30 hover:border-cyan-400 rounded-[4px] p-1.5 flex flex-col justify-between items-start text-cyan-300 hover:text-white text-[7.5px] sm:text-[8.5px] font-bold leading-tight cursor-pointer transition-colors duration-300 text-left relative shadow-[0_0_12px_rgba(34,211,238,0.08)] overflow-hidden"
                    >
                      {/* Rotating HUD compass/radar dial */}
                      <motion.div
                        variants={{
                          hover: { rotate: 180, scale: 1.2, opacity: 0.65 }
                        }}
                        initial={{ rotate: 0, scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 120, damping: 14 }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 border-dashed border-cyan-300 rounded-full flex items-center justify-center pointer-events-none drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]"
                      >
                        <div className="w-10 h-10 border border-cyan-200/50 rounded-full border-t-transparent border-b-transparent animate-[spin_6s_linear_infinite]" />
                      </motion.div>

                      <span className="z-10">Contact</span>
                    </motion.button>

                    {/* Row 3, Card 8: Instagram Icon */}
                    <motion.a
                      whileHover="hover"
                      whileTap={{ scale: 0.95 }}
                      variants={{
                        hover: { scale: 1.02 }
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      href="https://instagram.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aspect-square bg-neutral-950/85 backdrop-blur-md hover:bg-cyan-950/60 border border-cyan-500/30 hover:border-cyan-400 rounded-[4px] p-1.5 flex flex-col justify-center items-center text-cyan-300 hover:text-white cursor-pointer transition-colors duration-300 text-center relative group shadow-[0_0_12px_rgba(34,211,238,0.08)] overflow-hidden"
                    >
                      {/* Rotating HUD compass/radar dial */}
                      <motion.div
                        variants={{
                          hover: { rotate: 180, scale: 1.2, opacity: 0.65 }
                        }}
                        initial={{ rotate: 0, scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 120, damping: 14 }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 border-dashed border-cyan-300 rounded-full flex items-center justify-center pointer-events-none drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]"
                      >
                        <div className="w-10 h-10 border border-cyan-200/50 rounded-full border-t-transparent border-b-transparent animate-[spin_6s_linear_infinite]" />
                      </motion.div>

                      <svg className="w-4 h-4 fill-cyan-300 group-hover:fill-white transition-transform duration-300 group-hover:scale-110 z-10" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                      </svg>
                    </motion.a>

                    {/* Row 3, Card 9: LinkedIn Icon */}
                    <motion.a
                      whileHover="hover"
                      whileTap={{ scale: 0.95 }}
                      variants={{
                        hover: { scale: 1.02 }
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      href="https://linkedin.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aspect-square bg-neutral-950/85 backdrop-blur-md hover:bg-cyan-950/60 border border-cyan-500/30 hover:border-cyan-400 rounded-[4px] p-1.5 flex flex-col justify-center items-center text-cyan-300 hover:text-white cursor-pointer transition-colors duration-300 text-center relative group shadow-[0_0_12px_rgba(34,211,238,0.08)] overflow-hidden"
                    >
                      {/* Rotating HUD compass/radar dial */}
                      <motion.div
                        variants={{
                          hover: { rotate: 180, scale: 1.2, opacity: 0.65 }
                        }}
                        initial={{ rotate: 0, scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 120, damping: 14 }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 border-dashed border-cyan-300 rounded-full flex items-center justify-center pointer-events-none drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]"
                      >
                        <div className="w-10 h-10 border border-cyan-200/50 rounded-full border-t-transparent border-b-transparent animate-[spin_6s_linear_infinite]" />
                      </motion.div>

                      <svg className="w-4 h-4 fill-cyan-300 group-hover:fill-white transition-transform duration-300 group-hover:scale-110 z-10" viewBox="0 0 24 24">
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                      </svg>
                    </motion.a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 3. RIGHT PANEL: Sound Visualizer */}
            <motion.button
              whileHover="hover"
              whileTap={{ scale: 0.95 }}
              variants={{
                hover: { scale: 1.05, y: -2 }
              }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
              onClick={toggleSound}
              className="h-8 w-full flex items-center justify-between px-2 bg-cyan-950/45 backdrop-blur-md border border-cyan-500/30 rounded-[4px] cursor-pointer shadow-[0_0_12px_rgba(34,211,238,0.15)] transition-colors duration-300 hover:bg-cyan-900/40 hover:border-cyan-400 relative group overflow-hidden"
            >
              {/* Rotating HUD compass/radar dial */}
              <motion.div
                variants={{
                  hover: { rotate: 180, scale: 1.2, opacity: 0.65 }
                }}
                initial={{ rotate: 0, scale: 0.8, opacity: 0 }}
                transition={{ type: "spring", stiffness: 120, damping: 14 }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 border-dashed border-cyan-300 rounded-full flex items-center justify-center pointer-events-none drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]"
              >
                <div className="w-10 h-10 border border-cyan-200/50 rounded-full border-t-transparent border-b-transparent animate-[spin_6s_linear_infinite]" />
              </motion.div>
              {/* Micro-accents: 4 hollow square corners */}
              <span className="absolute top-0.5 left-0.5 w-0.5 h-0.5 border border-cyan-400/50 bg-transparent" />
              <span className="absolute top-0.5 right-0.5 w-0.5 h-0.5 border border-cyan-400/50 bg-transparent" />
              <span className="absolute bottom-0.5 left-0.5 w-0.5 h-0.5 border border-cyan-400/50 bg-transparent" />
              <span className="absolute bottom-0.5 right-0.5 w-0.5 h-0.5 border border-cyan-400/50 bg-transparent" />
 
              <span className="text-[8px] sm:text-[9px] font-bold text-cyan-300 group-hover:text-white tracking-[0.05em] uppercase transition-colors">
                {isPlaying ? "SOUND: ON" : "SOUND: OFF"}
              </span>
 
              {/* Pulsing Soundwave icon / Cyber Visualizer */}
              <div className="flex items-end gap-[2px] h-2.5 opacity-80 group-hover:opacity-100 transition-opacity">
                <span 
                  className={`w-[1px] bg-cyan-300 group-hover:bg-white rounded-full transition-all duration-300 ${isPlaying ? 'animate-[pulse_0.8s_infinite] h-2.5' : 'h-[2.5px]'}`} 
                />
                <span 
                  className={`w-[1px] bg-cyan-300 group-hover:bg-white rounded-full transition-all duration-300 ${isPlaying ? 'animate-[pulse_0.5s_infinite_0.1s] h-2' : 'h-[2.5px]'}`} 
                />
                <span 
                  className={`w-[1px] bg-cyan-300 group-hover:bg-white rounded-full transition-all duration-300 ${isPlaying ? 'animate-[pulse_1.0s_infinite_0.2s] h-3' : 'h-[2.5px]'}`} 
                />
                <span 
                  className={`w-[1px] bg-cyan-300 group-hover:bg-white rounded-full transition-all duration-300 ${isPlaying ? 'animate-[pulse_0.7s_infinite_0.3s] h-1.5' : 'h-[2.5px]'}`} 
                />
              </div>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
