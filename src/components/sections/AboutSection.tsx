"use client";

import { motion } from "framer-motion";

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

export default function AboutSection() {
  return (
    <section 
      id="about" 
      className="h-screen w-full relative flex items-center justify-center p-6 sm:p-20 pointer-events-none overflow-hidden select-none"
    >
      <div className="w-full max-w-5xl flex flex-col md:flex-row items-center justify-between gap-12 pointer-events-auto relative z-10 font-mono">
        
        {/* ======================================================== */}
        {/* LEFT SIDE: Narrative Story (Curved Arc Chassis Panel)    */}
        {/* ======================================================== */}
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={blurFadeIn}
          custom={0}
          className="w-full md:w-[48%] bg-neutral-950/40 backdrop-blur-xl border-l border-t border-b border-white/5 rounded-l-[140px] pl-10 pr-6 py-8 relative flex flex-col gap-6 shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-colors duration-500 hover:border-white/10"
        >
          {/* Subtle gold-bronze corner accents on the curved sasis */}
          <span className="absolute top-0 left-[140px] w-2 h-2 border-t border-amber-500/20" />
          <span className="absolute bottom-0 left-[140px] w-2 h-2 border-b border-amber-500/20" />
          <span className="absolute top-0 right-0 w-2 h-2 border-t border-r border-amber-500/20" />
          <span className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-amber-500/20" />

          {/* Heading telemetry */}
          <div className="flex flex-col gap-2 relative z-10 pl-6">
            <motion.span 
              variants={blurFadeIn}
              custom={0.1}
              className="text-[8px] text-amber-500/50 font-bold tracking-[0.35em] uppercase flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 bg-amber-500/30 rounded-full animate-pulse" />
              STATION // NARRATIVE
            </motion.span>
            
            <motion.h2 
              variants={blurFadeIn}
              custom={0.2}
              className="text-xl sm:text-2xl text-white font-extrabold tracking-[0.15em] uppercase font-sans leading-none mt-1"
            >
              KIMY EKA ARDIANSYAH
            </motion.h2>
            
            <motion.div 
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: false }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
              className="w-10 h-[1px] bg-amber-500/20 mt-1 origin-left" 
            />
          </div>

          {/* Clean biography text (Slow fade reveal) */}
          <div className="flex flex-col gap-4 text-[11px] sm:text-xs text-neutral-400 leading-relaxed font-sans select-text relative z-10 pl-6">
            <motion.p variants={blurFadeIn} custom={0.3}>
              Saya adalah seorang <strong className="text-white font-semibold">Creative Developer & UI/UX Designer</strong> yang memadukan logika pemrograman modern dengan estetika visual tingkat tinggi untuk menciptakan petualangan digital interaktif.
            </motion.p>
            <motion.p variants={blurFadeIn} custom={0.4}>
              Bagaikan reaktor daya <strong className="text-amber-500/70 font-semibold">Inti Matahari (Solar Core)</strong> yang stabil, saya percaya bahwa kode program yang kokoh adalah energi utama yang menopang desain visual yang memukau. Saya berfokus pada pengembangan web imersif 3D, interaksi mikro dinamis, dan sistem HUD siber-minimalis.
            </motion.p>
            <motion.p variants={blurFadeIn} custom={0.5}>
              Melalui perpaduan teknologi Next.js, Three.js (WebGL), dan animasi berbasis fisika, saya berupaya memperluas batas kegunaan antarmuka web melampaui desain standar—menghadirkan pengalaman luar biasa yang berpusat pada pengguna.
            </motion.p>
          </div>

          {/* Footer stats */}
          <motion.div 
            variants={blurFadeIn} 
            custom={0.6}
            className="flex gap-6 text-[8.5px] text-neutral-500 tracking-[0.2em] border-t border-white/5 pt-5 pl-6"
          >
            <span className="flex items-center gap-1">
              STATUS: <span className="text-amber-500/60 font-bold animate-pulse">ACTIVE</span>
            </span>
            <span>SYSTEM CORE: STABLE</span>
          </motion.div>
        </motion.div>

        {/* ======================================================== */}
        {/* RIGHT SIDE: The "Solar Compass" Hologram Radar           */}
        {/* ======================================================== */}
        <div className="relative w-full md:w-[48%] h-[380px] flex items-center justify-center mt-8 md:mt-0">
          
          {/* ======================================================== */}
          {/* ASTRONOMICAL DIAL OVERLAY (Background Vector Canvas)     */}
          {/* ======================================================== */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none hidden md:block">
            {/* Center is at (230, 190) */}
            
            {/* Diagonal Vektor Line 1 (To Core Modules - Top Right) */}
            <motion.path 
              d="M 230 190 L 335 80" 
              stroke="rgba(245, 158, 11, 0.15)" 
              strokeWidth="0.75" 
              strokeDasharray="3, 3"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: false }}
              transition={{ duration: 1.0, ease: "easeOut", delay: 0.3 }}
            />
            
            {/* Diagonal Vektor Line 2 (To Telemetry Stats - Bottom Right) */}
            <motion.path 
              d="M 230 190 L 335 300" 
              stroke="rgba(245, 158, 11, 0.15)" 
              strokeWidth="0.75" 
              strokeDasharray="3, 3"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: false }}
              transition={{ duration: 1.0, ease: "easeOut", delay: 0.4 }}
            />

            {/* Diagonal Vektor Line 3 (To Philosophy - Bottom Left) */}
            <motion.path 
              d="M 230 190 L 125 300" 
              stroke="rgba(245, 158, 11, 0.15)" 
              strokeWidth="0.75" 
              strokeDasharray="3, 3"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: false }}
              transition={{ duration: 1.0, ease: "easeOut", delay: 0.5 }}
            />

            {/* Concentric Rotating Outer Compass Ring */}
            <motion.circle 
              cx="230" 
              cy="190" 
              r="78" 
              stroke="rgba(245, 158, 11, 0.12)" 
              strokeWidth="0.75" 
              strokeDasharray="3, 5" 
              fill="none"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
              style={{ transformOrigin: "230px 190px" }}
            />

            {/* Concentric Rotating Inner Segmented Ring */}
            <motion.circle 
              cx="230" 
              cy="190" 
              r="52" 
              stroke="rgba(245, 158, 11, 0.2)" 
              strokeWidth="1.25" 
              strokeDasharray="30, 8, 8, 8" 
              fill="none"
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
              style={{ transformOrigin: "230px 190px" }}
            />

            {/* Core crosshair markers */}
            <line x1="230" y1="100" x2="230" y2="280" stroke="rgba(245, 158, 11, 0.05)" strokeWidth="0.5" />
            <line x1="140" y1="190" x2="320" y2="190" stroke="rgba(245, 158, 11, 0.05)" strokeWidth="0.5" />
            
            {/* Tiny Core Golden Dot */}
            <circle cx="230" cy="190" r="3" fill="#f59e0b" opacity="0.65" />
            
            {/* Orbit degree labels */}
            <text x="230" y="94" fill="rgba(245, 158, 11, 0.25)" fontSize="5.5" textAnchor="middle">000°</text>
            <text x="325" y="192" fill="rgba(245, 158, 11, 0.25)" fontSize="5.5" textAnchor="start">090°</text>
            <text x="230" y="294" fill="rgba(245, 158, 11, 0.25)" fontSize="5.5" textAnchor="middle">180°</text>
            <text x="135" y="192" fill="rgba(245, 158, 11, 0.25)" fontSize="5.5" textAnchor="end">270°</text>
          </svg>

          {/* ======================================================== */}
          {/* FLOATING BLUEPRINT ASYMMETRIC NODES (Text Info Blocks)   */}
          {/* ======================================================== */}

          {/* Node 1: Core Tech Modules (Top Right on Desktop) */}
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false }}
            variants={blurFadeIn}
            custom={0.25}
            className="w-full md:absolute md:top-2 md:right-[-12px] md:w-[230px] flex flex-col gap-1.5 md:pl-2"
          >
            <span className="text-[7.5px] text-amber-500/50 font-bold tracking-[0.3em] uppercase leading-none">
              {"// MODULE ENGINEERING SPEC"}
            </span>
            <div className="border-t border-white/5 pt-2 flex flex-col gap-1 text-[9px] text-neutral-400">
              <div>
                <span className="text-white font-bold font-sans text-[9.5px]">NEXT.JS / REACT</span>
                <span className="text-[7.5px] text-neutral-500 mt-0.5 block leading-none">Framework Core System</span>
              </div>
              <div className="border-t border-white/5 pt-1 mt-1">
                <span className="text-white font-bold font-sans text-[9.5px]">THREE.JS / WEBGL</span>
                <span className="text-[7.5px] text-neutral-500 mt-0.5 block leading-none">Celestial 3D Space Scene</span>
              </div>
              <div className="border-t border-white/5 pt-1 mt-1">
                <span className="text-white font-bold font-sans text-[9.5px]">TS / TAILWIND</span>
                <span className="text-[7.5px] text-neutral-500 mt-0.5 block leading-none">Robust Telemetry UI Styling</span>
              </div>
            </div>
          </motion.div>

          {/* Node 2: System Metrics (Bottom Right on Desktop) */}
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false }}
            variants={blurFadeIn}
            custom={0.35}
            className="w-full md:absolute md:bottom-2 md:right-[-12px] md:w-[230px] flex flex-col gap-1.5 md:pl-2 mt-6 md:mt-0"
          >
            <span className="text-[7.5px] text-amber-500/50 font-bold tracking-[0.3em] uppercase leading-none">
              {"// PERFORMANCE FLUX METRICS"}
            </span>
            <div className="border-t border-white/5 pt-2 flex flex-col gap-2 font-mono text-[9px] text-neutral-300">
              {/* Metric 1 */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center text-[7.5px] leading-none">
                  <span className="text-neutral-500">UX FLUX SPEED</span>
                  <span className="text-amber-500/60 font-bold">95%</span>
                </div>
                <div className="w-full h-[1.5px] bg-neutral-900 rounded-[0.5px] overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: "95%" }}
                    viewport={{ once: false }}
                    transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
                    className="h-full bg-amber-500/50"
                  />
                </div>
              </div>

              {/* Metric 2 */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center text-[7.5px] leading-none">
                  <span className="text-neutral-500">CODE ARCH STABILITY</span>
                  <span className="text-amber-500/60 font-bold">90%</span>
                </div>
                <div className="w-full h-[1.5px] bg-neutral-900 rounded-[0.5px] overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: "90%" }}
                    viewport={{ once: false }}
                    transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.6 }}
                    className="h-full bg-amber-500/50"
                  />
                </div>
              </div>

              {/* Metric 3 */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center text-[7.5px] leading-none">
                  <span className="text-neutral-500">CREATIVE SENSITIVITY</span>
                  <span className="text-amber-500/70 font-bold">98.4%</span>
                </div>
                <div className="w-full h-[1.5px] bg-neutral-900 rounded-[0.5px] overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: "98.4%" }}
                    viewport={{ once: false }}
                    transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.7 }}
                    className="h-full bg-amber-500/60"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Node 3: Philosophy (Bottom Left on Desktop) */}
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false }}
            variants={blurFadeIn}
            custom={0.45}
            className="w-full md:absolute md:bottom-2 md:left-[-12px] md:w-[210px] flex flex-col gap-1.5 md:pr-2 mt-6 md:mt-0"
          >
            <span className="text-[7.5px] text-amber-500/50 font-bold tracking-[0.3em] uppercase leading-none">
              {"// NARRATIVE MISSION RANGE"}
            </span>
            <div className="border-t border-white/5 pt-2 relative z-10">
              <p className="text-[9.5px] font-mono text-neutral-400 leading-relaxed font-sans italic">
                &quot;Menembus batasan kegunaan web biasa dengan merakit sinergi murni antara keindahan desain grafis dan logika algoritma yang tangguh.&quot;
              </p>
            </div>
          </motion.div>
          
        </div>

      </div>
    </section>
  );
}
