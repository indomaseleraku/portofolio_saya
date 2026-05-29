"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

interface Project {
  id: string;
  title: string;
  platform: string;
  marker: string;
  services: string;
  role: string;
  status: string;
  specs: string[];
  description: string;
  tech: string[];
  siteUrl: string;
  codeUrl: string;
  image: string;
}

// Premium siber-cyber showcase projects aligned with Evolve table columns
const projects: Project[] = [
  {
    id: "ongoing-01",
    title: "ON GOING",
    platform: "-",
    marker: "(a.)",
    services: "-",
    role: "Creative Developer",
    status: "ACTIVE",
    specs: [],
    description: "Ongoing portfolio project showcase.",
    tech: [],
    siteUrl: "#",
    codeUrl: "#",
    image: "/projects/ongoing-brutalist.png",
  },
  {
    id: "ongoing-02",
    title: "ON GOING",
    platform: "-",
    marker: "(b.)",
    services: "-",
    role: "Creative Developer",
    status: "ACTIVE",
    specs: [],
    description: "Ongoing portfolio project showcase.",
    tech: [],
    siteUrl: "#",
    codeUrl: "#",
    image: "/projects/ongoing-topographic.png",
  },
  {
    id: "ongoing-03",
    title: "ON GOING",
    platform: "-",
    marker: "(c.)",
    services: "-",
    role: "Creative Developer",
    status: "ACTIVE",
    specs: [],
    description: "Ongoing portfolio project showcase.",
    tech: [],
    siteUrl: "#",
    codeUrl: "#",
    image: "/projects/ongoing-terminal.png",
  },
  {
    id: "ongoing-04",
    title: "ON GOING",
    platform: "-",
    marker: "(d.)",
    services: "-",
    role: "Creative Developer",
    status: "ACTIVE",
    specs: [],
    description: "Ongoing portfolio project showcase.",
    tech: [],
    siteUrl: "#",
    codeUrl: "#",
    image: "/projects/ongoing-blueprint.png",
  },
  {
    id: "ongoing-05",
    title: "ON GOING",
    platform: "-",
    marker: "(e.)",
    services: "-",
    role: "Creative Developer",
    status: "ACTIVE",
    specs: [],
    description: "Ongoing portfolio project showcase.",
    tech: [],
    siteUrl: "#",
    codeUrl: "#",
    image: "/projects/ongoing-filmgrain.png",
  },
  {
    id: "ongoing-06",
    title: "ON GOING",
    platform: "-",
    marker: "(f.)",
    services: "-",
    role: "Creative Developer",
    status: "ACTIVE",
    specs: [],
    description: "Ongoing portfolio project showcase.",
    tech: [],
    siteUrl: "#",
    codeUrl: "#",
    image: "/projects/ongoing-typography.png",
  },
  {
    id: "ongoing-07",
    title: "ON GOING",
    platform: "-",
    marker: "(g.)",
    services: "-",
    role: "Creative Developer",
    status: "ACTIVE",
    specs: [],
    description: "Ongoing portfolio project showcase.",
    tech: [],
    siteUrl: "#",
    codeUrl: "#",
    image: "/projects/ongoing-white-on-black.png",
  },
  {
    id: "ongoing-08",
    title: "ON GOING",
    platform: "-",
    marker: "(h.)",
    services: "-",
    role: "Creative Developer",
    status: "ACTIVE",
    specs: [],
    description: "Ongoing portfolio project showcase.",
    tech: [],
    siteUrl: "#",
    codeUrl: "#",
    image: "/projects/ongoing-black-on-white.png",
  },
  {
    id: "ongoing-09",
    title: "ON GOING",
    platform: "-",
    marker: "(i.)",
    services: "-",
    role: "Creative Developer",
    status: "ACTIVE",
    specs: [],
    description: "Ongoing portfolio project showcase.",
    tech: [],
    siteUrl: "#",
    codeUrl: "#",
    image: "/projects/ongoing-jokowi.png",
  },
  {
    id: "ongoing-10",
    title: "ON GOING",
    platform: "-",
    marker: "(j.)",
    services: "-",
    role: "Creative Developer",
    status: "ACTIVE",
    specs: [],
    description: "Ongoing portfolio project showcase.",
    tech: [],
    siteUrl: "#",
    codeUrl: "#",
    image: "/projects/ongoing-prabowo.png",
  },
];

export default function WorkSection() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Queue of ongoing box-expand transitions — each hover adds a new entry.
  // Multiple entries = multiple boxes growing simultaneously when hovering fast.
  const [transitionQueue, setTransitionQueue] = useState<Array<{ idx: number; key: number }>>([]);
  const queueKeyRef = useRef(0);

  // The image index that is fully settled as the base layer (no animation).
  const settledIdxRef = useRef<number>(0);

  const handleHoverProject = useCallback((id: string | null) => {
    if (!isTouchDevice) {
      setHoveredId(id);
      if (id !== null) {
        const idx = projects.findIndex(p => p.id === id);
        if (idx !== -1) {
          const key = ++queueKeyRef.current;
          setActiveIdx(idx);
          // Push this transition into the queue
          setTransitionQueue(prev => [...prev, { idx, key }]);
          // After animation completes, remove from queue and settle
          setTimeout(() => {
            setTransitionQueue(prev => {
              const next = prev.filter(item => item.key !== key);
              // If queue is now empty, this was the last transition — settle it
              if (next.length === 0) {
                settledIdxRef.current = idx;
              }
              return next;
            });
          }, 700);
        }
      }
    }
  }, [isTouchDevice]);

  // Restricted Magnetic Parallax values using smooth springs for the center column
  const offsetX = useMotionValue(0);
  const offsetY = useMotionValue(0);
  const springOffsetX = useSpring(offsetX, { damping: 32, stiffness: 100, mass: 0.8 });
  const springOffsetY = useSpring(offsetY, { damping: 32, stiffness: 100, mass: 0.8 });

  // Check if current viewport is a touch device to optimize interaction safely
  useEffect(() => {
    const checkTouch = () => {
      setIsTouchDevice(
        "ontouchstart" in window || 
        navigator.maxTouchPoints > 0 ||
        window.innerWidth < 768
      );
    };
    checkTouch();
    window.addEventListener("resize", checkTouch);
    return () => window.removeEventListener("resize", checkTouch);
  }, []);

  // Update mouse position coordinates relative to the viewport
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isTouchDevice) {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const offsetXVal = (e.clientX - centerX) / centerX;
      const offsetYVal = (e.clientY - centerY) / centerY;

      // Update magnetic spring values (restricted sway)
      offsetX.set(offsetXVal * 30);
      offsetY.set(offsetYVal * 20);
    }
  };

  const renderColoredMarker = (marker: string, isHighlighted: boolean) => {
    const cleaned = marker.replace(/[()]/g, "").trim();
    return (
      <span className="font-mono">
        <span className={isHighlighted ? "text-cyan-400 font-bold animate-pulse" : "text-cyan-400/50"}>(</span>
        <span className={`mx-0.5 sm:mx-1 ${isHighlighted ? "text-white font-extrabold" : "text-neutral-400"}`}>{cleaned}</span>
        <span className={isHighlighted ? "text-cyan-400 font-bold animate-pulse" : "text-cyan-400/50"}>)</span>
      </span>
    );
  };

  return (
    <section 
      id="work" 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="h-screen w-full relative flex items-center justify-center p-6 sm:p-20 sm:pb-32 pb-24 pointer-events-none overflow-hidden select-none"
    >
      
      {/* ======================================================== */}
      {/* 12-COLUMN OVERLAY BACKGROUND BLUEPRINT GRIDLINES         */}
      {/* ======================================================== */}
      {/* DIAPUS: Halaman dibiarkan bersih tanpa kisi-kisi latar belakang vertikal */}

      <div className="w-full max-w-7xl flex flex-col items-center justify-center gap-10 pointer-events-auto relative z-10 font-mono px-6 sm:px-20">
        
        {/* Sleek Evolve-Style Table Header */}
        <div className="w-full grid grid-cols-12 gap-3 sm:gap-6 items-center text-[11px] sm:text-[13px] uppercase font-mono tracking-[0.2em] pb-5 sm:pb-6 px-4 sm:px-6 text-neutral-500 relative z-30 select-none">
          {/* Col 1-2: Project Name */}
          <div className="col-span-6 sm:col-span-2 text-left">
            Project Name
          </div>

          {/* Col 3-4: Platform */}
          <div className="col-span-4 sm:col-span-2 text-left hidden sm:block">
            Platform
          </div>

          {/* Col 5: Spacer */}
          <div className="hidden sm:block sm:col-span-1 text-center">
            &nbsp;
          </div>

          {/* Col 6-7: My Project header with premium Evolve-style sliding micro-animation (Absolute Center of Screen) */}
          <div className="col-span-2 sm:col-span-2 text-center whitespace-nowrap relative h-5 overflow-hidden group cursor-pointer flex items-center justify-center text-neutral-500 font-mono tracking-[0.2em] uppercase select-none">
            <span className="text-[11px] sm:text-[13px] text-cyan-400/50 mr-1 transition-colors duration-300 group-hover:text-cyan-400 font-bold">(</span>
            <div className="relative h-full flex items-center overflow-hidden">
              <span className="transition-all duration-300 block transform group-hover:-translate-y-full group-hover:opacity-0">
                <span className="hidden sm:inline">My Project</span>
                <span className="sm:hidden">Project</span>
              </span>
              <span className="absolute inset-0 transition-all duration-300 block transform translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 text-cyan-400 font-extrabold flex items-center justify-center">
                View All
              </span>
            </div>
            <span className="text-[11px] sm:text-[13px] text-cyan-400/50 ml-1 transition-colors duration-300 group-hover:text-cyan-400 font-bold">)</span>
          </div>

          {/* Col 8-9: Spacer to align with row index marker underneath */}
          <div className="hidden sm:block sm:col-span-2 text-center">
            &nbsp;
          </div>

          {/* Col 10-12: Service */}
          <div className="col-span-4 sm:col-span-3 text-right">
            Service
          </div>
        </div>

        {/* ======================================================== */}
        {/* EVOLVE-STYLE PROJECT TABLE DIRECTORY LIST (Relative Wrap) */}
        {/* ======================================================== */}
        <div 
          className="w-full relative py-4 sm:py-6"
          onMouseLeave={() => handleHoverProject(null)}
        >
          <div className="w-full flex flex-col gap-y-4 sm:gap-y-6 relative z-10 max-h-[68vh] sm:max-h-[70vh] overflow-y-auto items-center pr-1 sm:pr-2 no-scrollbar scroll-smooth">
            {projects.length === 0 ? (
              <div className="text-[11px] text-neutral-600 uppercase tracking-widest font-mono py-12">
                [ NO ACTIVE PROJECTS IN DATABASE ]
              </div>
            ) : (
              projects.map((proj) => {
                const isHovered = hoveredId === proj.id;

                return (
                  <div 
                    key={proj.id}
                    className="w-full flex flex-col relative"
                    onMouseEnter={() => handleHoverProject(proj.id)}
                  >
                    {/* Invisible Hitbox Helper that extends into the vertical gaps to capture hover seamlessly */}
                    <div 
                      className="absolute -inset-y-2 sm:-inset-y-3 left-0 right-0 z-0 pointer-events-auto"
                      onMouseEnter={() => handleHoverProject(proj.id)}
                    />

                    <a
                      href={proj.siteUrl}
                      className={`w-full py-8 sm:py-10 grid grid-cols-12 gap-3 sm:gap-6 items-center cursor-pointer transition-all duration-150 relative select-none px-4 sm:px-6 text-[12px] sm:text-[15px] tracking-wider rounded-[4px] z-10 ${
                        isHovered 
                          ? "bg-white/5 text-white font-extrabold shadow-[0_4px_20px_rgba(255,255,255,0.02)]" 
                          : `text-neutral-300 ${!isTouchDevice ? "hover:text-white" : ""}`
                      }`}
                    >
                      {/* Col 1-2: Project Title Name */}
                      <div className="col-span-6 sm:col-span-2 uppercase font-mono font-bold tracking-wider text-left">
                        {proj.title}
                      </div>

                      {/* Col 3-4: Platform/Engine */}
                      <div className={`col-span-4 sm:col-span-2 uppercase text-left transition-colors duration-150 hidden sm:block ${
                        isHovered ? "text-white" : "text-neutral-400"
                      }`}>
                        {proj.platform}
                      </div>

                      {/* Col 5-8: Massive Spacer for spacious center mockup space */}
                      <div className="hidden sm:block sm:col-span-4 text-center">
                        &nbsp;
                      </div>

                      {/* Col 9: Index Marker (Original Position - Center Right) */}
                      <div className="col-span-2 sm:col-span-1 text-center transition-colors duration-150">
                        {renderColoredMarker(proj.marker, isHovered)}
                      </div>

                      {/* Col 10-12: Primary Services Specs */}
                      <div className={`col-span-4 sm:col-span-3 text-right transition-colors duration-150 overflow-hidden text-ellipsis whitespace-nowrap ${
                        isHovered ? "text-white" : "text-neutral-400/80"
                      }`}>
                        {proj.services}
                      </div>
                    </a>
                  </div>
                );
              })
            )}

          </div>

          {/* Centered Global Showcase Column — clip-path expand from center */}
          <div className="absolute inset-y-0 left-0 right-0 grid grid-cols-12 gap-3 sm:gap-6 pointer-events-none z-20 hidden sm:grid">
            <motion.div
              style={{
                x: springOffsetX,
                y: springOffsetY,
              }}
              animate={{
                opacity: hoveredId !== null ? 1 : 0
              }}
              transition={{
                duration: 0.35,
                ease: "easeInOut"
              }}
              className="col-span-4 col-start-5 h-full relative pointer-events-none"
            >
              {/* Layer 1: Settled base image — fully visible, no animation */}
              <div className="absolute inset-0 px-2 flex items-center justify-center overflow-hidden">
                <img
                  src={projects[settledIdxRef.current].image}
                  alt={projects[settledIdxRef.current].title}
                  className="w-full h-full object-cover rounded-[4px] shadow-[0_20px_50px_rgba(0,0,0,0.85)] border border-white/10"
                />
              </div>

              {/* Layer 2+: Transition queue — each entry is a box growing from center.
                  When hovering fast, multiple boxes expand simultaneously (stacked). */}
              {transitionQueue.map(({ idx, key }) => (
                <motion.div
                  key={key}
                  initial={{ clipPath: "inset(50% 50% 50% 50% round 4px)" }}
                  animate={{ clipPath: "inset(0% 0% 0% 0% round 4px)" }}
                  transition={{
                    duration: 0.65,
                    ease: [0.76, 0, 0.24, 1],
                  }}
                  className="absolute inset-0 px-2 flex items-center justify-center overflow-hidden"
                >
                  <img
                    src={projects[idx].image}
                    alt={projects[idx].title}
                    className="w-full h-full object-cover rounded-[4px] shadow-[0_20px_50px_rgba(0,0,0,0.85)] border border-white/10"
                  />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

      </div>

    </section>
  );
}
