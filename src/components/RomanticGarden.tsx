import React, { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Sparkles, Compass, Flower } from "lucide-react";

export const RomanticGarden: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const x = (clientX - window.innerWidth / 2) / 35;
      const y = (clientY - window.innerHeight / 2) / 35;
      setMousePosition({ x, y });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Framer Motion viewport scroll parallax
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const backgroundY = useTransform(scrollYProgress, [0, 1], [-50, 50]);
  const textY = useTransform(scrollYProgress, [0, 1], [-20, 80]);
  const foregroundY = useTransform(scrollYProgress, [0, 1], [40, -60]);

  // Pre-seed some romantic phrases that fade in of their own
  const [activePhraseIndex, setActivePhraseIndex] = useState(0);
  const gardenPhrases = [
    "“The fragrance of Madhumalati blossoms on summer nights, whispering the poetry of our connection.”",
    "“In the silent sanctuary of our secret garden, every blooming petal represents a promise made.”",
    "“We grow together, our roots intertwined deep in the earth, our branches holding hands in the sky.”",
  ];

  useEffect(() => {
    const intv = setInterval(() => {
      setActivePhraseIndex((prev) => (prev + 1) % gardenPhrases.length);
    }, 6000);
    return () => clearInterval(intv);
  }, [gardenPhrases.length]);

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-[700px] flex flex-col items-center justify-center overflow-hidden py-16 px-6 bg-gradient-to-b from-[#07030f]/10 to-[#12071f]/50"
      id="romantic-garden-root"
    >
      {/* Visual Depth Stack! */}

      {/* Layer 1: Moonlight (Distant and beautiful) */}
      <motion.div
        style={{ y: backgroundY }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none z-0"
      >
        <div className="w-[450px] h-[450px] bg-[#ffd1e6]/10 rounded-full blur-[100px] mix-blend-screen opacity-70 animate-slow-pulse" />
      </motion.div>

      {/* Layer 2: Parallax vines and flower clouds */}
      <motion.div
        style={{
          x: mousePosition.x * 0.5,
          y: mousePosition.y * 0.5,
        }}
        className="absolute inset-0 pointer-events-none z-10 flex justify-between"
      >
        {/* Left hanging clusters */}
        <div className="w-64 h-full relative left-4 top-2 md:left-12 opacity-40">
          <svg className="w-full h-full text-pink-400" viewBox="0 0 100 100" fill="none">
            <path d="M10 0 C25 30, 15 60, 30 90" stroke="currentColor" strokeWidth="0.8" />
            <path d="M30 40 C45 50, 40 60, 50 70" stroke="currentColor" strokeWidth="0.5" />
            <circle cx="30" cy="40" r="3" fill="#ff4d8d" />
            <circle cx="20" cy="55" r="4.5" fill="#ffffff" />
            <circle cx="28" cy="72" r="3" fill="#ffd1e6" />
            <circle cx="35" cy="85" r="2.5" fill="#ff79b0" />
            {/* Added details */}
            <circle cx="45" cy="65" r="3" fill="#ff4d8d" />
            <circle cx="42" cy="78" r="2" fill="#ffffff" />
          </svg>
        </div>

        {/* Right hanging clusters */}
        <div className="w-64 h-full relative right-4 top-10 md:right-12 opacity-40 scale-x-[-1]">
          <svg className="w-full h-full text-pink-300" viewBox="0 0 100 100" fill="none">
            <path d="M5 0 C20 40, 30 70, 25 100" stroke="currentColor" strokeWidth="0.8" />
            <path d="M25 45 C35 55, 40 65, 45 75" stroke="currentColor" strokeWidth="0.5" />
            <circle cx="25" cy="45" r="3.5" fill="#ffffff" />
            <circle cx="15" cy="58" r="3" fill="#ff79b0" />
            <circle cx="25" cy="75" r="4.5" fill="#ff4d8d" />
            <circle cx="35" cy="85" r="2" fill="#ffd1e6" />
          </svg>
        </div>
      </motion.div>

      {/* Layer 3: Central Cinematic Card (Glassmorphic) with text & bloom */}
      <motion.div
        style={{ y: textY }}
        className="relative z-20 max-w-2xl text-center px-8 py-10 md:py-14 rounded-3xl glass box-glow-pink flex flex-col items-center"
      >
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#ff4d8d]/30 to-transparent" />

        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#ff4d8d]/10 border border-[#ff4d8d]/20 mb-6 text-[#ff4d8d] shadow-[0_0_15px_rgba(255,77,141,0.2)]">
          <Flower className="w-6 h-6 animate-spin-slow" />
        </div>

        <span className="text-xs font-mono uppercase tracking-[0.4em] text-[#ff79b0] mb-4 block">
          Section II • Romantic Garden
        </span>

        <h3 className="text-2xl md:text-3xl font-display font-medium text-white tracking-tight mb-6 text-glow-pink">
          The Madhumalati Garden
        </h3>

        {/* Sliding Poetic Messages with Framer Motion */}
        <div className="min-h-[80px] flex items-center justify-center px-4">
          <motion.p
            key={activePhraseIndex}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-lg md:text-xl font-serif italic font-light text-pink-100 leading-relaxed md:leading-loose text-glow-white"
          >
            {gardenPhrases[activePhraseIndex]}
          </motion.p>
        </div>

        {/* Soft glowing interactive indicators */}
        <div className="flex items-center gap-2 mt-8">
          {gardenPhrases.map((_, index) => (
            <button
              id={`garden-phrase-dot-${index}`}
              key={index}
              className={`w-2 h-2 rounded-full transition-all duration-500 ${
                activePhraseIndex === index ? "w-6 bg-[#ff4d8d]" : "bg-white/20"
              }`}
              onClick={() => setActivePhraseIndex(index)}
            />
          ))}
        </div>
      </motion.div>

      {/* Layer 4: Floating details with close-foreground parallax petals */}
      <motion.div
        style={{
          x: mousePosition.x * -0.8,
          y: foregroundY,
        }}
        className="absolute inset-0 pointer-events-none z-30 flex items-end justify-around"
      >
        {/* Out of focus floating foreground flowers */}
        <div className="w-16 h-16 bg-[#ff4d8d]/20 rounded-full blur-[4px] relative bottom-12 left-6 animate-bounce" />
        <div className="w-24 h-24 bg-[#ffd1e6]/10 rounded-full blur-[8px] relative bottom-32 -right-16 animate-pulse" />
      </motion.div>

      <div className="absolute bottom-4 flex items-center gap-2 text-xs font-mono text-white/40 tracking-wider pointer-events-none z-20">
        <Sparkles className="w-3.5 h-3.5 animate-pulse text-[#ff79b0]" />
        <span>PARALLAX DRIVEN ENVIRONMENT</span>
      </div>
    </div>
  );
};
