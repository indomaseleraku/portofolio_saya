"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Custom premium motion settings for soft blur fade
const blurFadeIn = {
  hidden: { opacity: 0, y: 25, filter: "blur(10px)" },
  visible: (customDelay: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 1.0,
      ease: [0.16, 1, 0.3, 1] as const, // Apple standard cubic-bezier curve
      delay: customDelay,
    },
  }),
};

interface TechNode {
  id: string;
  name: string;
  category: string;
  stability: number;
  status: string;
  description: string;
  level: string;
}

// Full premium dictionary of technologies mapped to their diagnostic telemetry
const techDetails: Record<string, TechNode> = {
  nextjs: {
    id: "nextjs",
    name: "NEXT.JS",
    category: "FRAMEWORK CORE",
    stability: 98,
    status: "ONLINE // OPERATIONAL",
    description: "Arsitektur App Router modern sebagai fondasi utama aplikasi, mengoptimalkan Server-Side Rendering (SSR) dan performa perutean sasis orbital.",
    level: "GRID ANCHOR [LVL 01]",
  },
  react: {
    id: "react",
    name: "REACT",
    category: "UI INTERFACE SYSTEM",
    stability: 95,
    status: "ACTIVE // STABLE",
    description: "Pustaka antarmuka berbasis komponen deklaratif untuk merakit interaksi mikro dinamis dan siklus hidup state kemudi panel.",
    level: "GRID CORE [LVL 01]",
  },
  typescript: {
    id: "typescript",
    name: "TYPESCRIPT",
    category: "SYSTEM CONSTRAINTS",
    stability: 97,
    status: "SAFE // STABLE",
    description: "Menjamin tipe data super ketat di seluruh modul navigasi guna mencegah galat tak terduga dalam kompilasi telemetry.",
    level: "GRID CONSTRAINT [LVL 02]",
  },
  tailwind: {
    id: "tailwind",
    name: "TAILWIND CSS",
    category: "CHASSIS SHAPING",
    stability: 92,
    status: "READY // STANDBY",
    description: "Utilitas gaya ultra-cepat untuk mendesain sasis visual HUD, transisi transparan kaca, dan tata letak responsif siber.",
    level: "VISUAL SHAPER [LVL 02]",
  },
  threejs: {
    id: "threejs",
    name: "THREE.JS",
    category: "3D SPATIAL ENGINE",
    stability: 94,
    status: "ONLINE // ACTIVE",
    description: "Mesin grafik WebGL untuk merender ruang angkasa 3D realistis, tata surya, orbit planet, dan sistem bintang.",
    level: "SPATIAL ENGINE [LVL 01]",
  },
  r3f: {
    id: "r3f",
    name: "REACT THREE FIBER",
    category: "R3F BRIDGE LAYER",
    stability: 90,
    status: "ACTIVE // OPERATIONAL",
    description: "Jembatan deklaratif React untuk Three.js, mengoordinasikan orbit planet dinamis secara prosedural di dalam kanvas.",
    level: "INTEGRATION LAYER [LVL 02]",
  },
  framer: {
    id: "framer",
    name: "FRAMER MOTION",
    category: "UX DYNAMICS ENGINE",
    stability: 96,
    status: "ACTIVE // SMOOTH",
    description: "Menggerakkan seluruh animasi transisi halus sasis HUD, efek blur-fade in, dan interaksi rasi bintang secara kinetik.",
    level: "KINETIC SOLVER [LVL 02]",
  },
  gsap: {
    id: "gsap",
    name: "GSAP",
    category: "CHRONO TIMELINES",
    stability: 91,
    status: "READY // STANDBY",
    description: "Mesin animasi berkinerja tinggi untuk kurva pergerakan presisi tinggi dan koreografi linier antar stasiun ruang angkasa.",
    level: "CHRONO SCALER [LVL 03]",
  },
  supabase: {
    id: "supabase",
    name: "SUPABASE",
    category: "DATA FLUX MATRIX",
    stability: 88,
    status: "STANDBY // SYNCED",
    description: "Infrastruktur database real-time & otentikasi di awan untuk sinkronisasi telemetri data pengguna secara dinamis.",
    level: "FLUX RECEIVER [LVL 03]",
  },
  figma: {
    id: "figma",
    name: "FIGMA",
    category: "UX SCHEMATICS Blueprint",
    stability: 99,
    status: "VERIFIED // SOURCE",
    description: "Kanvas cetak biru utama untuk merancang tata letak HUD siber-minimalis sebelum mulai dikonversikan menjadi kode murni.",
    level: "SCHEMATIC BLUEPRINT [LVL 02]",
  },
};

const connections = [
  { from: "nextjs", to: "react" },
  { from: "react", to: "typescript" },
  { from: "react", to: "tailwind" },
  { from: "typescript", to: "figma" },
  { from: "nextjs", to: "threejs" },
  { from: "threejs", to: "r3f" },
  { from: "nextjs", to: "framer" },
  { from: "framer", to: "gsap" },
  { from: "nextjs", to: "supabase" },
  { from: "supabase", to: "figma" },
];

const nodes = [
  { id: "nextjs", label: "Next.js", x: 250, y: 200, core: true },
  { id: "react", label: "React", x: 170, y: 130, core: false },
  { id: "typescript", label: "TypeScript", x: 100, y: 90, core: false },
  { id: "tailwind", label: "Tailwind CSS", x: 200, y: 70, core: false },
  { id: "threejs", label: "Three.js", x: 330, y: 150, core: true },
  { id: "r3f", label: "R3F (WebGL)", x: 410, y: 100, core: false },
  { id: "framer", label: "Framer Motion", x: 340, y: 260, core: false },
  { id: "gsap", label: "GSAP Animation", x: 420, y: 310, core: false },
  { id: "supabase", label: "Supabase", x: 160, y: 270, core: false },
  { id: "figma", label: "Figma UI", x: 90, y: 220, core: false },
];

const mockLogs = [
  "[SYS_LOAD] CPU core payload: 2.8% // TEMPERATURE: 41.2°C",
  "[WEBGL_STAT] Rendering solar system canvas: 6.94ms (144.0Hz)",
  "[GRID_SYNC] Aligning diagonal vector vectors...",
  "[SOUND] Audio loop output active: ambient.mp3 @ 48KHz",
  "[DIAGNOSTICS] Grid status station // 02: 100% OPERATIONAL",
  "[COMMUNICATION] Listening on orbital stasiun liaison console...",
  "[COMPASS] Solar compass heading locked at 000°",
  "[ORBIT_LERP] Decaying camera damping factor successfully",
  "[CHASSIS] Drawing rounded glassmorphic chassis boundary...",
  "[ANTIGRAVITY] Physics stabilizer status: TRUE",
  "[NODE_STATION] Awaiting interactive cyber click/hover inputs...",
];

export default function DiagnosticsSection() {
  const [hoveredTech, setHoveredTech] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>(() => mockLogs.slice(0, 7));
  const consoleContainerRef = useRef<HTMLDivElement | null>(null);

  // Slowly generate simulated siber-cyber telemetry logging feed
  useEffect(() => {
    const interval = setInterval(() => {
      const randomLog = mockLogs[Math.floor(Math.random() * mockLogs.length)];
      const timestamp = new Date().toLocaleTimeString("id-ID", { hour12: false });
      const entry = `[${timestamp}] ${randomLog}`;
      
      setLogs((prev) => {
        const updated = [...prev, entry];
        if (updated.length > 9) updated.shift();
        return updated;
      });
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  // Auto-scroll logs container locally to bottom
  useEffect(() => {
    if (consoleContainerRef.current) {
      consoleContainerRef.current.scrollTop = consoleContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const activeTechData = hoveredTech ? techDetails[hoveredTech] : null;

  return (
    <section 
      id="diagnostics" 
      className="h-screen w-full relative flex items-center justify-center p-6 sm:p-20 pointer-events-none overflow-hidden select-none"
    >
      <div className="w-full max-w-5xl flex flex-col md:flex-row items-center justify-between gap-12 pointer-events-auto relative z-10 font-mono">
        
        {/* ======================================================== */}
        {/* LEFT SIDE: Interactive Telemetry Console (Chassis)       */}
        {/* ======================================================== */}
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={blurFadeIn}
          custom={0}
          className="w-full md:w-[48%] bg-neutral-950/40 backdrop-blur-xl border-l border-t border-b border-white/5 rounded-l-[140px] pl-10 pr-6 py-8 relative flex flex-col gap-5 shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-colors duration-500 hover:border-cyan-500/10 min-h-[380px]"
        >
          {/* Subtle cyan corner accents on the curved sasis */}
          <span className="absolute top-0 left-[140px] w-2 h-2 border-t border-cyan-500/20" />
          <span className="absolute bottom-0 left-[140px] w-2 h-2 border-b border-cyan-500/20" />
          <span className="absolute top-0 right-0 w-2 h-2 border-t border-r border-cyan-500/20" />
          <span className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-cyan-500/20" />

          {/* Heading telemetry */}
          <div className="flex flex-col gap-2 relative z-10 pl-6">
            <motion.span 
              variants={blurFadeIn}
              custom={0.1}
              className="text-[8px] text-cyan-400/50 font-bold tracking-[0.35em] uppercase flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 bg-cyan-400/30 rounded-full animate-pulse" />
              STATION // DIAGNOSTICS
            </motion.span>
            
            <motion.h2 
              variants={blurFadeIn}
              custom={0.2}
              className="text-xl sm:text-2xl text-white font-extrabold tracking-[0.15em] uppercase font-sans leading-none mt-1"
            >
              TECH DIAGNOSTICS
            </motion.h2>
            
            <motion.div 
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: false }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
              className="w-10 h-[1px] bg-cyan-500/20 mt-1 origin-left" 
            />
          </div>

          {/* Core Content Area: Switches between hovered tech stats and simulated matrix logging */}
          <div className="flex-1 flex flex-col gap-4 relative z-10 pl-6 min-h-[220px]">
            <AnimatePresence mode="wait">
              {activeTechData ? (
                <motion.div
                  key={activeTechData.id}
                  initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col gap-3 font-sans text-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-white/5 pb-2">
                    <div>
                      <span className="text-[7.5px] text-cyan-400/60 font-bold tracking-[0.2em] block font-mono">
                        {activeTechData.level}
                      </span>
                      <span className="text-white font-extrabold text-sm tracking-wider uppercase font-sans mt-0.5 block">
                        {activeTechData.name}
                      </span>
                    </div>
                    <span className="text-[8px] bg-cyan-950/40 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-[2px] font-mono tracking-widest leading-none self-start sm:self-center">
                      {activeTechData.status}
                    </span>
                  </div>

                  <p className="text-[11px] text-neutral-400 leading-relaxed font-sans mt-1">
                    {activeTechData.description}
                  </p>

                  <div className="flex flex-col gap-1.5 mt-2 font-mono">
                    <div className="flex justify-between items-center text-[7.5px] leading-none">
                      <span className="text-neutral-500 uppercase tracking-widest">COGNITIVE STABILITY</span>
                      <span className="text-cyan-400/80 font-bold">{activeTechData.stability}%</span>
                    </div>
                    <div className="w-full h-[1.5px] bg-neutral-900 rounded-[0.5px] overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${activeTechData.stability}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="h-full bg-cyan-400/50"
                      />
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="default-logs"
                  initial={{ opacity: 0, filter: "blur(4px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(4px)" }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col gap-3 h-full"
                >
                  <p className="text-[10px] text-neutral-400 leading-relaxed font-sans">
                    Arahkan kursor Anda ke bintang-bintang <strong className="text-cyan-400/70 font-semibold font-sans">Rasi Bintang Teknologi</strong> di sisi kanan untuk memicu diagnostik mendalam sistem telemetry.
                  </p>

                  {/* Cyber Terminal Matrix Logs Console */}
                  <div 
                    ref={consoleContainerRef}
                    className="flex-1 flex flex-col bg-neutral-950/70 border border-white/5 rounded-[4px] p-3 font-mono text-[8px] text-neutral-500 overflow-y-auto max-h-[140px] shadow-inner select-text gap-1 scrollbar-thin"
                  >
                    <div className="text-[7px] text-cyan-400/30 uppercase tracking-[0.2em] mb-1 pb-1 border-b border-white/5 leading-none">
                      CONSOLE MATRIX OUTPUT //
                    </div>
                    {logs.map((log, idx) => (
                      <div key={idx} className="whitespace-nowrap overflow-hidden text-ellipsis font-mono leading-relaxed">
                        <span className="text-cyan-500/20">&gt;</span> {log}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer stats */}
          <motion.div 
            variants={blurFadeIn} 
            custom={0.6}
            className="flex gap-6 text-[8.5px] text-neutral-500 tracking-[0.2em] border-t border-white/5 pt-5 pl-6"
          >
            <span className="flex items-center gap-1">
              STATUS: <span className="text-cyan-400/60 font-bold animate-pulse">MONITORING</span>
            </span>
            <span>GRID SYSTEM: SYNCED</span>
          </motion.div>
        </motion.div>

        {/* ======================================================== */}
        {/* RIGHT SIDE: Interactive Constellation Vector Tree        */}
        {/* ======================================================== */}
        <div className="relative w-full md:w-[48%] h-[380px] flex items-center justify-center mt-8 md:mt-0">
          
          <svg className="absolute inset-0 w-full h-full pointer-events-none hidden md:block">
            {/* Center coordinates reference: 250 200 */}
            
            {/* 1. Dynamic self-drawing constellation vectors */}
            {connections.map((conn, idx) => {
              const fromNode = nodes.find(n => n.id === conn.from);
              const toNode = nodes.find(n => n.id === conn.to);
              if (!fromNode || !toNode) return null;

              const isHighlighted = hoveredTech === conn.from || hoveredTech === conn.to;

              return (
                <motion.path 
                  key={idx}
                  d={`M ${fromNode.x} ${fromNode.y} L ${toNode.x} ${toNode.y}`} 
                  stroke={isHighlighted ? "rgba(34, 211, 238, 0.4)" : "rgba(34, 211, 238, 0.12)"} 
                  strokeWidth={isHighlighted ? "1.25" : "0.75"}
                  strokeDasharray={isHighlighted ? "none" : "3, 3"}
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: false }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.1 + idx * 0.05 }}
                />
              );
            })}

            {/* 2. Concentric Orbit Rings behind constellation to elevate HUD alignment */}
            <motion.circle 
              cx="250" 
              cy="200" 
              r="110" 
              stroke="rgba(34, 211, 238, 0.04)" 
              strokeWidth="0.5" 
              strokeDasharray="4, 10"
              fill="none"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 60, ease: "linear" }}
              style={{ transformOrigin: "250px 200px" }}
            />
            <motion.circle 
              cx="250" 
              cy="200" 
              r="60" 
              stroke="rgba(34, 211, 238, 0.06)" 
              strokeWidth="0.5" 
              fill="none"
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
              style={{ transformOrigin: "250px 200px" }}
            />

            {/* Radial coordinates markings */}
            <line x1="250" y1="50" x2="250" y2="350" stroke="rgba(34, 211, 238, 0.03)" strokeWidth="0.5" />
            <line x1="100" y1="200" x2="400" y2="200" stroke="rgba(34, 211, 238, 0.03)" strokeWidth="0.5" />
          </svg>

          {/* 3. Star Nodes (HTML absolute positioned elements to support seamless touch & mouse events) */}
          <div className="absolute inset-0 w-full h-full pointer-events-none">
            {nodes.map((node) => {
              const isHovered = hoveredTech === node.id;
              const isCore = node.core;

              return (
                <div
                  key={node.id}
                  style={{
                    position: "absolute",
                    left: `${(node.x / 500) * 100}%`,
                    top: `${(node.y / 400) * 100}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                  className="pointer-events-auto cursor-pointer group flex flex-col items-center justify-center"
                  onMouseEnter={() => setHoveredTech(node.id)}
                  onMouseLeave={() => setHoveredTech(null)}
                  onClick={() => setHoveredTech(hoveredTech === node.id ? null : node.id)}
                >
                  {/* Outer Glowing Neon Halo */}
                  <motion.div
                    animate={{
                      scale: isHovered ? [1, 1.4, 1] : 1,
                      opacity: isHovered ? 0.4 : 0,
                    }}
                    transition={{
                      repeat: isHovered ? Infinity : 0,
                      duration: 1.8,
                      ease: "easeInOut",
                    }}
                    className="absolute w-7 h-7 bg-cyan-400/30 rounded-full blur-[4px] pointer-events-none"
                  />

                  {/* Twinkling Star Dot */}
                  <motion.div
                    animate={{
                      scale: isHovered ? 1.3 : [1, 1.15, 1],
                      boxShadow: isHovered 
                        ? "0 0 12px rgba(34, 211, 238, 0.8)" 
                        : "0 0 4px rgba(34, 211, 238, 0.2)",
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: isCore ? 3.0 : 4.5,
                      delay: (node.x + node.y) * 0.005,
                      ease: "easeInOut",
                    }}
                    className={`w-2 h-2 rounded-full border transition-colors duration-300 pointer-events-none ${
                      isHovered
                        ? "bg-white border-cyan-400"
                        : isCore
                        ? "bg-cyan-400 border-cyan-300/40"
                        : "bg-cyan-900 border-cyan-400/30"
                    }`}
                  />

                  {/* Micro Text Label */}
                  <span 
                    className={`absolute top-4 select-none whitespace-nowrap text-[8px] font-mono tracking-widest transition-all duration-300 font-bold ${
                      isHovered 
                        ? "text-white translate-y-[1px]" 
                        : isCore
                        ? "text-cyan-400/80" 
                        : "text-neutral-500/70"
                    }`}
                  >
                    {node.label.toUpperCase()}
                  </span>
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
}
