import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mail, MailOpen, AlertCircle, Heart, Sparkles, ChevronDown } from "lucide-react";
import { LoveLetter } from "../types";

interface LoveLetterSectionProps {
  letters: LoveLetter[];
  onEnvelopeOpen: () => void; // Multi-layered romantic soundtrack trigger
}

export const LoveLetterSection: React.FC<LoveLetterSectionProps> = ({
  letters,
  onEnvelopeOpen,
}) => {
  const [selectedLetter, setSelectedLetter] = useState<LoveLetter | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeLetterId, setActiveLetterId] = useState<string>("");
  const [typedText, setTypedText] = useState("");
  const [typingIndex, setTypingIndex] = useState(0);

  useEffect(() => {
    if (letters.length > 0 && !activeLetterId) {
      setActiveLetterId(letters[0].id);
    }
  }, [letters]);

  const currentLetterInstance = letters.find((l) => l.id === activeLetterId) || letters[0];

  const handleOpenLetter = () => {
    setIsOpen(true);
    onEnvelopeOpen(); // Trigger subtle romantic track soundtrack background climax
    setSelectedLetter(currentLetterInstance);

    // Typing ink animation setup
    setTypedText("");
    setTypingIndex(0);
  };

  const handleClose = () => {
    setIsOpen(false);
    setSelectedLetter(null);
    setTypedText("");
  };

  // Typing effect runner
  useEffect(() => {
    if (!isOpen || !selectedLetter) return;

    if (typingIndex < selectedLetter.content.length) {
      const charTimer = setTimeout(() => {
        setTypedText((prev) => prev + selectedLetter.content[typingIndex]);
        setTypingIndex((p) => p + 1);
      }, selectedLetter.revealAnimation === "typing" ? 20 : 5); // Faster reveal for long letters

      return () => clearTimeout(charTimer);
    }
  }, [selectedLetter, isOpen, typingIndex]);

  return (
    <div className="relative w-full py-16 px-4 flex flex-col items-center bg-transparent" id="love-letter-workspace">
      {/* Absolute Glow backdrops */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#ff4d8d]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="text-center max-w-xl mx-auto mb-16 relative z-10">
        <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#ff79b0] mb-2 block">
          Section VI • Sealed Whispers
        </span>
        <h2 className="text-3xl md:text-4xl font-display font-medium text-white mb-2 leading-none text-glow-pink">
          Sealed Love Letters
        </h2>
        <p className="text-sm font-sans font-light text-pink-100/70 leading-relaxed">
          Poetic letters written from the soul. Select a letter below, click the seal, and let the ink unfold its mysteries.
        </p>
      </div>

      {/* Letters Tab Selector */}
      {letters.length > 1 && !isOpen && (
        <div className="flex gap-3 mb-10 overflow-x-auto max-w-full pb-2">
          {letters.map((letter) => (
            <button
              id={`tab-letter-btn-${letter.id}`}
              key={letter.id}
              onClick={() => setActiveLetterId(letter.id)}
              className={`px-5 py-2 rounded-xl text-xs font-mono tracking-wider uppercase border whitespace-nowrap cursor-pointer transition-all ${
                activeLetterId === letter.id
                  ? "bg-[#ff4d8d]/10 text-white border-[#ff4d8d] box-glow-pink"
                  : "bg-white/5 text-white/50 border-white/5 hover:text-white"
              }`}
            >
              ❤️ {letter.title}
            </button>
          ))}
        </div>
      )}

      {/* Main Luxury Envelope Graphic and Interactions */}
      {!isOpen && currentLetterInstance && (
        <div className="relative flex flex-col items-center">
          {/* Animated Wax Seal click target */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleOpenLetter}
            className="group relative cursor-pointer flex flex-col items-center"
          >
            {/* Core Envelope Visual body container */}
            <div className="relative w-[320px] h-[200px] bg-[#1a1030] rounded-2xl border border-white/10 flex flex-col items-center justify-center overflow-hidden shadow-2xl shadow-pink-500/5">
              {/* Triangular Top flap background representation wrapper */}
              <div className="absolute top-0 left-0 right-0 h-0 border-t-[80px] border-t-[#251545]/80 border-x-[160px] border-x-transparent z-10 pointer-events-none" />

              {/* Envelope pocket cover overlay representing triangular flaps pointing in */}
              <div className="absolute bottom-0 left-0 right-0 h-[120px] bg-[#12071f]/90 border-t border-white/5 z-0 pointer-events-none" />

              <Mail className="w-12 h-12 text-[#ff4d8d] group-hover:scale-110 transition-transform duration-500 z-10 relative" id="closed-envelope-icon" />

              <span className="text-xs font-mono uppercase tracking-widest text-[#ff79b0] mt-3 z-10 animate-pulse relative">
                Click to Open Letter
              </span>
            </div>

            {/* Heart Seal Wax Badge floating exactly at coordinate */}
            <div className="absolute top-[60px] left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-[#ff4d8d] border border-[#ff79b0] opacity-95 flex items-center justify-center shadow-lg transform z-20 group-hover:rotate-12 transition-transform" id="envelope-wax-seal-heart animate-pulse">
              <Heart className="w-5 h-5 text-white fill-white" />
            </div>
          </motion.div>
        </div>
      )}

      {/* Animated open backdrop sheet letters */}
      <AnimatePresence>
        {isOpen && selectedLetter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ y: 80, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 80, scale: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="w-full max-w-2xl max-h-[85vh] p-6 md:p-10 rounded-3xl glass backdrop-blur-2xl overflow-y-auto box-glow-pink relative flex flex-col shadow-2xl"
              id="unfolded-letter-modal"
            >
              {/* Gorgeous aesthetic stationary header logo representation */}
              <div className="flex justify-center items-center gap-2 border-b border-white/5 pb-4 mb-6">
                <MailOpen className="w-5 h-5 text-[#ff4d8d]" />
                <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#ff79b0]">
                  Unfolded Love Epistle
                </span>
              </div>

              {/* Ink Script Display with Playfair cursive font */}
              <h3 className="text-2xl md:text-3xl font-serif italic text-white text-center mb-6 text-glow-pink">
                {selectedLetter.title}
              </h3>

              <div className="flex-1 px-2 md:px-6">
                {/* Typewriter ink character flow */}
                <p className="text-md md:text-lg font-serif italic text-pink-100 whitespace-pre-line leading-relaxed md:leading-loose text-glow-white tracking-wide">
                  {selectedLetter.revealAnimation === "typing" ? typedText : selectedLetter.content}

                  {/* Elegant flashing ink quill cursor */}
                  {selectedLetter.revealAnimation === "typing" && typingIndex < selectedLetter.content.length && (
                    <span className="inline-block w-2.5 h-4 bg-pink-400 opacity-60 ml-1 animate-pulse" />
                  )}
                </p>
              </div>

              {/* Ink Feather logo footer */}
              <div className="flex justify-center mt-8 pt-4 border-t border-white/5">
                <button
                  id="close-unfolded-letter-btn"
                  onClick={handleClose}
                  className="px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-mono uppercase tracking-wider text-[#ff79b0] hover:text-white border border-white/5 transition-all cursor-pointer select-none active:scale-95"
                >
                  Close & Re-Seal Letter
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
