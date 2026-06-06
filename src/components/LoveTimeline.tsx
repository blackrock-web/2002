import React, { useState } from "react";
import { motion } from "motion/react";
import { Calendar, Play, Pause, Heart, Sparkles, Volume2 } from "lucide-react";
import { TimelineMemory } from "../types";

interface LoveTimelineProps {
  memories: TimelineMemory[];
}

export const LoveTimeline: React.FC<LoveTimelineProps> = ({ memories }) => {
  const [playingVoiceNoteId, setPlayingVoiceNoteId] = useState<string | null>(null);
  const [audioInstance, setAudioInstance] = useState<HTMLAudioElement | null>(null);

  const handleVoiceNotePlay = (memory: TimelineMemory) => {
    if (!memory.voiceNoteUrl) return;

    if (playingVoiceNoteId === memory.id) {
      // Pause
      if (audioInstance) {
        audioInstance.pause();
      }
      setPlayingVoiceNoteId(null);
    } else {
      // Stop old track if playing
      if (audioInstance) {
        audioInstance.pause();
      }

      setPlayingVoiceNoteId(memory.id);
      const audio = new Audio(memory.voiceNoteUrl);
      setAudioInstance(audio);
      audio.volume = 0.8;
      audio.play().catch((err) => console.error("Autoplay voice note issue", err));

      audio.onended = () => {
        setPlayingVoiceNoteId(null);
      };
    }
  };

  // Convert animation style string into Framer Motion initial parameters
  const getFramerParams = (style: 'fade' | 'slide' | 'scale' | 'glow') => {
    switch (style) {
      case "slide":
        return {
          initial: { opacity: 0, x: -50 },
          whileInView: { opacity: 1, x: 0 },
          viewport: { once: true, margin: "-100px" },
          transition: { duration: 0.8, ease: "easeOut" }
        };
      case "scale":
        return {
          initial: { opacity: 0, scale: 0.8 },
          whileInView: { opacity: 1, scale: 1 },
          viewport: { once: true, margin: "-100px" },
          transition: { duration: 0.8, ease: "easeOut" }
        };
      case "glow":
        return {
          initial: { opacity: 0, filter: "brightness(0.3) blur(4px)" },
          whileInView: { opacity: 1, filter: "brightness(1) blur(0)" },
          viewport: { once: true, margin: "-100px" },
          transition: { duration: 1.2, ease: "easeOut" }
        };
      case "fade":
      default:
        return {
          initial: { opacity: 0, y: 30 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-100px" },
          transition: { duration: 0.8, ease: "easeOut" }
        };
    }
  };

  // Sort memories in chronological order or custom indexes
  const sortedMemories = [...memories].sort((a, b) => {
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  return (
    <div className="relative w-full py-16 px-4 bg-transparent flex flex-col items-center" id="love-timeline-root">
      {/* Absolute floating lights */}
      <div className="absolute top-1/3 left-10 w-72 h-72 bg-purple-500/5 rounded-full blur-[90px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-10 w-72 h-72 bg-[#ff4d8d]/5 rounded-full blur-[90px] pointer-events-none" />

      <div className="text-center max-w-xl mx-auto mb-16 relative z-10">
        <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#ff79b0] mb-2 block">
          Section V • Sacred Chronicles
        </span>
        <h2 className="text-3xl md:text-4xl font-display font-medium text-white mb-2 tracking-tight text-glow-pink">
          Our Love Timeline
        </h2>
        <p className="text-sm font-sans font-light text-pink-100/70 leading-relaxed">
          The cinematic walk of our story. A constellation of precious moments, smiles, and whispers preserved for eternity.
        </p>
      </div>

      <div className="relative w-full max-w-3xl flex flex-col gap-12">
        {/* The Vertical Conduit Line */}
        <div className="absolute left-[20px] md:left-1/2 md:-translate-x-1/2 top-4 bottom-4 w-[2px] bg-gradient-to-b from-[#ff4d8d]/10 via-[#ff4d8d]/40 to-[#251545]/10 pointer-events-none" />

        {sortedMemories.map((memory, index) => {
          const isLeft = index % 2 === 0;
          const animParams = getFramerParams(memory.animationStyle);

          return (
            <div
              key={memory.id}
              className={`relative flex flex-col md:flex-row w-full ${isLeft ? "md:flex-row" : "md:flex-row-reverse"}`}
            >
              {/* Timeline Center Pulse Node */}
              <div className="absolute left-[20px] md:left-1/2 md:-translate-x-1/2 top-3 w-5 h-5 rounded-full bg-[#12071f] border-[3px] border-[#ff4d8d] shadow-[0_0_10px_rgba(255,77,141,0.6)] z-20 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
              </div>

              {/* Memory Card Wrapper */}
              <motion.div
                {...animParams}
                className={`w-full md:w-[46%] ml-10 md:ml-0 ${
                  isLeft ? "md:pr-10 md:text-right" : "md:pl-10 md:text-left"
                }`}
              >
                <div className="p-6 rounded-2xl glass hover:border-white/15 transition-all duration-300 box-glow-pink relative">
                  {/* Glowing header bar */}
                  <div className="absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-[#ff4d8d]/20 to-transparent" />

                  {/* Date Badge */}
                  <div className={`flex items-center gap-2 text-xs font-mono text-[#ff79b0] mb-3 ${
                    isLeft ? "md:justify-end" : "justify-start"
                  }`}>
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{memory.date}</span>
                  </div>

                  {/* Title & Desc */}
                  <h3 className="text-xl font-display font-medium text-white mb-2 text-glow-pink">
                    {memory.title}
                  </h3>
                  <p className="text-sm font-sans font-light text-pink-100/75 leading-relaxed mb-4 whitespace-pre-line">
                    {memory.description}
                  </p>

                  {/* Optional Memory Photo image representation */}
                  {memory.photoUrl && (
                    <div className="w-full aspect-[16/10] rounded-xl overflow-hidden mb-4 border border-white/5 shadow-inner">
                      <img
                        src={memory.photoUrl}
                        alt={memory.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 select-none"
                      />
                    </div>
                  )}

                  {/* Optional Voice Recording Element */}
                  {memory.voiceNoteUrl && (
                    <div className={`flex ${isLeft ? "md:justify-end" : "justify-start"} mt-2`}>
                      <button
                        id={`timeline-voicenote-btn-${memory.id}`}
                        onClick={() => handleVoiceNotePlay(memory)}
                        className="py-1.5 px-3.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 text-xs text-glow-pink text-white flex items-center gap-2 cursor-pointer transition-all active:scale-95"
                      >
                        {playingVoiceNoteId === memory.id ? (
                          <>
                            <Pause className="w-3.5 h-3.5 text-[#ff4d8d]" />
                            <span>Pause Voice Note</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 text-pink-400 fill-pink-400" />
                            <span>Listen to Voice Note</span>
                          </>
                        )}
                        <Volume2 className="w-3.5 h-3.5 opacity-60 animate-pulse text-[#ff79b0]" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Dead side padding spacer representing the empty alternate half in grid mapping */}
              <div className="hidden md:block w-[46%]" />
            </div>
          );
        })}
      </div>
    </div>
  );
};
