import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Compass, X, AlertTriangle, Sparkles } from "lucide-react";
import { ShayariPopup } from "../types";

interface ShayariPopupsProps {
  popupsList: ShayariPopup[];
  triggerForceBloom: () => void; // Parent callback to explode hearts or flowers!
}

export const ShayariPopups: React.FC<ShayariPopupsProps> = ({
  popupsList,
  triggerForceBloom,
}) => {
  const [activePopup, setActivePopup] = useState<ShayariPopup | null>(null);
  const [dislikeLevel, setDislikeLevel] = useState(0); // 0=normal, 1=level1, 2=level2, 3=level3

  // Sound triggering helper
  const playHearbeat = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(60, audioCtx.currentTime); // Low bass heartbeat thump
      gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      // Ignored if blocked by autoplay policies
    }
  };

  // Trigger Shayari popups randomly or when loaded
  useEffect(() => {
    const enabledPopups = popupsList.filter((p) => p.isEnabled);
    if (enabledPopups.length === 0) return;

    // Show first high priority popup after 5 seconds, then repeat
    const initialTimer = setTimeout(() => {
      const highPriority = enabledPopups.find((p) => p.priority === "high") || enabledPopups[0];
      setActivePopup(highPriority);
      setDislikeLevel(0);
      playHearbeat();
    }, 15000); // 15 seconds

    // Subsequent random timer
    const interval = setInterval(() => {
      if (!activePopup) {
        const randomIndex = Math.floor(Math.random() * enabledPopups.length);
        setActivePopup(enabledPopups[randomIndex]);
        setDislikeLevel(0);
        playHearbeat();
      }
    }, 45000); // every 45s

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [popupsList, activePopup]);

  const handleLoveIt = () => {
    triggerForceBloom();
    setActivePopup(null);
    setDislikeLevel(0);
  };

  const handleDislike = () => {
    setDislikeLevel((prev) => prev + 1);
  };

  // Render Shayari content
  const renderDialogueContent = () => {
    if (!activePopup) return null;

    switch (dislikeLevel) {
      case 1:
        return (
          <div className="flex flex-col items-center text-center">
            <span className="text-3xl mb-4">🥺</span>
            <h4 className="text-xl font-display font-medium text-white mb-3 tracking-tight">
              Are you absolutely sure? ❤️
            </h4>
            <p className="text-sm font-light text-pink-100/70 mb-6 leading-relaxed">
              My heart skipped three beats when you clicked that. You can't possibly dislike this sweet little verse... right?
            </p>
            <div className="flex gap-4 w-full">
              <button
                id="dislike-l1-love"
                type="button"
                onClick={handleLoveIt}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ff4d8d] to-[#ff79b0] text-white font-medium text-sm flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(255,77,141,0.3)]"
              >
                <Heart className="w-4 h-4 fill-white" />
                <span>Love It</span>
              </button>
              <button
                id="dislike-l1-reject"
                type="button"
                onClick={handleDislike}
                className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white/80 font-medium text-xs transition-all"
              >
                Still Don't Like It
              </button>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="flex flex-col items-center text-center">
            <span className="text-3xl mb-4">💔</span>
            <h4 className="text-xl font-display font-medium text-white mb-3 tracking-tight">
              My heart is a little sad now 🥺
            </h4>
            <p className="text-sm font-light text-pink-100/70 mb-6 leading-relaxed">
              I wrote every letter of this with romantic moonlight stardust, and now my universe is falling slightly out of orbit...
            </p>
            <div className="flex gap-4 w-full">
              <button
                id="dislike-l2-love"
                type="button"
                onClick={handleLoveIt}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ff4d8d] to-[#ff79b0] text-white font-medium text-sm flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(255,77,141,0.3)]"
              >
                <Heart className="w-4 h-4 fill-white" />
                <span>Love It</span>
              </button>
              <button
                id="dislike-l2-reject"
                type="button"
                onClick={handleDislike}
                className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white/80 font-medium text-xs transition-all"
              >
                Try Again
              </button>
            </div>
          </div>
        );
      case 3:
      default:
        return (
          <div className="flex flex-col items-center text-center">
            <span className="text-4xl mb-4 animate-bounce">😭</span>
            <h4 className="text-xl font-display font-medium text-white mb-3 tracking-tight">
              You really want to break my heart completely? ❤️
            </h4>
            <p className="text-sm font-light text-pink-100/70 mb-6 leading-relaxed">
              Alright, fine! But my cute little romantic algorithm is hardcoded to receive your celestial love. You have only one escape vector left!
            </p>
            <div className="flex gap-4 w-full">
              <button
                id="dislike-l3-love"
                type="button"
                onClick={handleLoveIt}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#ff4d8d] to-[#ff79b0] text-white font-semibold flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(255,77,141,0.4)] animate-pulse"
              >
                <Heart className="w-4 h-4 fill-white animate-ping" />
                <span>I Love It, For Real!</span>
              </button>
            </div>
          </div>
        );
      case 0:
        return (
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-3">
              <div className="w-7 h-7 rounded-full bg-pink-500/10 flex items-center justify-center text-pink-400">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <h4 className="text-md font-display font-medium text-white text-glow-pink">
                {activePopup.title}
              </h4>
              <span className="ml-auto text-[10px] font-mono uppercase bg-white/5 px-2 py-0.5 rounded text-white/40">
                {activePopup.priority}
              </span>
            </div>

            <p className="text-sm font-light text-pink-100/70 italic mb-4 leading-relaxed text-center">
              "{activePopup.message}"
            </p>

            {/* Poetic Shayari Script Display */}
            {activePopup.shayari && (
              <div className="my-3 p-4 rounded-xl bg-white/5 border border-white/5 text-center shadow-inner relative">
                <div className="absolute top-1 left-2 text-xl font-serif text-[#ff4d8d]/20">“</div>
                <p className="text-sm md:text-base font-serif italic text-pink-200 whitespace-pre-line leading-relaxed tracking-wide">
                  {activePopup.shayari}
                </p>
                <div className="absolute bottom-1 right-2 text-xl font-serif text-[#ff4d8d]/20">”</div>
              </div>
            )}

            {/* Response buttons */}
            <div className="flex gap-4 w-full mt-4 justify-center items-center">
              <button
                id="shayari-popup-love"
                type="button"
                onClick={handleLoveIt}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#ff4d8d] to-[#ff79b0] text-white font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,77,141,0.3)] hover:opacity-90 active:scale-95 transition-all"
              >
                <Heart className="w-4 h-4 fill-white" />
                <span>❤️ Love It</span>
              </button>

              <button
                id="shayari-popup-dislike"
                type="button"
                onClick={handleDislike}
                className="flex-1 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white/80 text-xs font-semibold tracking-wide border border-white/5 transition-all"
              >
                🥺 Don't Like It
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <AnimatePresence>
      {activePopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          {/* Subtle floral drifting background simulation on top */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30 select-none">
            <span className="absolute text-pink-500 top-10 left-10 animate-bounce">🌸</span>
            <span className="absolute text-pink-500 bottom-16 right-16 animate-pulse">✨</span>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="w-full max-w-md p-6 md:p-8 rounded-3xl border border-white/10 bg-[#12071f]/80 backdrop-blur-2xl box-glow-pink relative shadow-[0_0_30px_rgba(255,77,141,0.25)]"
          >
            {/* Glossy Reflection Lines */}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#ff4d8d]/30 to-transparent" />

            {/* Custom Close Button for Quick Exit if needed (behaves like a love reset!) */}
            <button
              id="close-shayari-popup"
              type="button"
              onClick={() => setActivePopup(null)}
              className="absolute top-4 right-4 text-white/30 hover:text-white/70 transition-all rounded-full p-1 bg-white/5 hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>

            {renderDialogueContent()}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
