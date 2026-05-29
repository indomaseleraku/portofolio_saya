"use client";

import { useEffect, useState, useRef } from "react";
import gsap from "gsap";
import Image from "next/image";

export default function Preloader() {
  const [isLoading, setIsLoading] = useState(true);
  
  // Ref for the single full-screen solid background overlay panel
  const panelRef = useRef<HTMLDivElement>(null);
  
  // Refs for letters & logo
  const kRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const aRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading) return;
    
    const tl = gsap.timeline({
      onComplete: () => {
        setIsLoading(false);
      },
    });

    // Initial states for letters
    gsap.set(kRef.current, { y: 50, opacity: 0 });
    gsap.set(logoRef.current, { scale: 0, opacity: 0 });
    gsap.set(aRef.current, { y: 50, opacity: 0 });
    
    // Initial state for the radial iris mask (completely black, transparent hole size: -15% to prevent leaks)
    gsap.set(panelRef.current, {
      "--clip-radius": "-15%"
    });

    // Phase 1: Staggered Entrance
    tl.to(kRef.current, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" })
      .to(logoRef.current, { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(1.7)" }, "-=0.4")
      .to(aRef.current, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, "-=0.4")
      .to({}, { duration: 0.5 }) // Brief pause

    // Phase 2: The Scatter (Gentler and slower drift)
    .addLabel("scatter")
    .to(kRef.current, { x: "-30vw", y: "35vh", duration: 2.0, ease: "power2.inOut" }, "scatter")
    .to(logoRef.current, { y: "35vh", duration: 2.0, ease: "power2.inOut" }, "scatter")
    .to(aRef.current, { x: "30vw", y: "35vh", duration: 2.0, ease: "power2.inOut" }, "scatter")

    // Phase 3: Circular Iris Reveal (Inside-Out Expanding Circle - Ultra-Slow & Majestic!)
    // Starts exactly at scatter+=3.5 (2.0s drift duration + 1.5s static dramatic pause)
    .addLabel("reveal", "scatter+=3.5")
    // Fade out the letters/logo extremely slowly and smoothly as the screen starts to open
    .to([kRef.current, logoRef.current, aRef.current], {
      opacity: 0,
      scale: 0.5, // elegant scale down for depth
      duration: 4.2, // Ultra-slow, highly smooth dissolve
      ease: "power2.out"
    }, "reveal")
    // Expand the transparent circle from -15% in the center to 140% at the edges (Inside-Out)
    .to(panelRef.current, {
      "--clip-radius": "140%",
      duration: 6.8, // Ultra-slow, highly elegant and cinematic
      ease: "power3.inOut"
    }, "reveal");
      
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden pointer-events-none">
      {/* Full-screen Solid Overlay Panel with Radial Gradient Iris Mask */}
      <div 
        ref={panelRef} 
        className="absolute inset-0 pointer-events-auto"
        style={{
          background: "radial-gradient(circle, transparent var(--clip-radius), #000000 calc(var(--clip-radius) + 15%))",
          willChange: "background"
        } as React.CSSProperties}
      />

      {/* Content Overlay */}
      <div className="absolute inset-0 flex items-center justify-center text-text-light pointer-events-none">
        <div className="flex items-center gap-4 sm:gap-8 text-7xl sm:text-9xl font-bold tracking-widest pointer-events-auto">
          <div ref={kRef} className="will-change-transform">K</div>
          <div ref={logoRef} className="will-change-transform flex items-center justify-center w-20 h-20 sm:w-32 sm:h-32">
            <Image 
              src="/logo.png" 
              alt="Logo" 
              width={128} 
              height={128} 
              className="object-contain w-full h-full"
              priority
              unoptimized
            />
          </div>
          <div ref={aRef} className="will-change-transform">A</div>
        </div>
      </div>
    </div>
  );
}
