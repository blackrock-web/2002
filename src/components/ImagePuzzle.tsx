import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Sparkles, Trophy, Shuffle, Eye, ZoomIn } from "lucide-react";
import { PuzzleSettings } from "../types";

interface ImagePuzzleProps {
  settings: PuzzleSettings;
  onSuccess: () => void;
}

interface Piece {
  id: number;
  correctIndex: number;
  currentIndex: number;
}

export const ImagePuzzle: React.FC<ImagePuzzleProps> = ({ settings, onSuccess }) => {
  const gridSize = settings.gridSize || 3;
  const numPieces = gridSize * gridSize;
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [solved, setSolved] = useState(false);
  const [isShowingPreview, setIsShowingPreview] = useState(false);
  const [moves, setMoves] = useState(0);

  // Initialize and shuffle puzzle pieces
  const initPuzzle = () => {
    // Generate origin coordinates
    const original: Piece[] = Array.from({ length: numPieces }, (_, i) => ({
      id: i,
      correctIndex: i,
      currentIndex: i,
    }));

    // Perform a robust random shuffle that ALWAYS leaves the puzzle shuffled
    let shuffledIndices = original.map((p) => p.correctIndex);
    let isIdentical = true;

    while (isIdentical) {
      shuffledIndices = shuffledIndices.sort(() => Math.random() - 0.5);
      // Ensure at least some elements of shuffled index changed coordinates
      isIdentical = shuffledIndices.every((val, i) => val === i);
    }

    const shuffledPieces = original.map((piece, i) => ({
      ...piece,
      currentIndex: shuffledIndices[i],
    }));

    setPieces(shuffledPieces);
    setSolved(false);
    setMoves(0);
  };

  useEffect(() => {
    initPuzzle();
  }, [gridSize, settings.imageUrl]);

  // Click to Swap Logic (Super intuitive, responsive and mobile-friendly!)
  const [selectedPieceId, setSelectedPieceId] = useState<number | null>(null);

  const handlePieceClick = (clickedPiece: Piece) => {
    if (solved) return;

    if (selectedPieceId === null) {
      setSelectedPieceId(clickedPiece.id);
    } else {
      if (selectedPieceId === clickedPiece.id) {
        // Deselect
        setSelectedPieceId(null);
        return;
      }

      // Swap currentIndex values inside array!
      const nextPieces = [...pieces];
      const p1Index = nextPieces.findIndex((p) => p.id === selectedPieceId);
      const p2Index = nextPieces.findIndex((p) => p.id === clickedPiece.id);

      if (p1Index !== -1 && p2Index !== -1) {
        const temp = nextPieces[p1Index].currentIndex;
        nextPieces[p1Index].currentIndex = nextPieces[p2Index].currentIndex;
        nextPieces[p2Index].currentIndex = temp;

        setPieces(nextPieces);
        setMoves((m) => m + 1);
        setSelectedPieceId(null);

        // Check if solved
        const isSolvedNow = nextPieces.every((p) => p.id === p.currentIndex);
        if (isSolvedNow) {
          setSolved(true);
          // Play a delightful tiny success chime
          try {
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
            osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
            osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
            osc.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.3); // C6
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.5);
          } catch (e) {}

          // Success trigger
          setTimeout(() => {
            onSuccess();
          }, 3000);
        }
      }
    }
  };

  return (
    <div className="relative w-full py-12 px-4 flex flex-col items-center justify-center bg-transparent" id="image-puzzle-root">
      <div className="text-center max-w-xl mx-auto mb-8 relative z-10">
        <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#ff79b0] mb-2 block">
          Section IV • Infinite Alignments
        </span>
        <h2 className="text-2xl md:text-3xl font-display font-medium text-white mb-2 leading-none text-glow-pink">
          Assemble Our Memory
        </h2>
        <p className="text-sm font-sans font-light text-pink-100/70 leading-relaxed z-10">
          The picture of our sweet moments has been shuffled throughout space. Click on any two tiles to swap their dimensions, aligning our universe to perfection.
        </p>
      </div>

      <div className="w-full max-w-lg p-6 rounded-3xl glass flex flex-col items-center box-glow-pink relative">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#ff4d8d]/30 to-transparent" />

        {/* Puzzle Stats and Controllers */}
        <div className="w-full flex items-center justify-between mb-4 text-xs font-mono text-white/60">
          <div className="flex gap-4">
            <span id="moves-count-span">Moves: {moves}</span>
            <span id="grid-difficulty-span">Grid: {gridSize}x{gridSize}</span>
          </div>

          <div className="flex gap-2.5">
            <button
              id="puzzle-preview-toggle-btn"
              onClick={() => setIsShowingPreview(!isShowingPreview)}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 active:scale-95 text-white flex items-center gap-1 border border-white/5 transition-all cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#ff79b0]" />
              <span>{isShowingPreview ? "Hide Model" : "Show Model"}</span>
            </button>

            <button
              id="puzzle-reshuffle-btn"
              onClick={initPuzzle}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 active:scale-95 text-white flex items-center gap-1 border border-white/5 transition-all cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-pink-300" />
              <span>Shuffle</span>
            </button>
          </div>
        </div>

        {/* The Grid Window */}
        <div className="relative w-full aspect-square max-w-[380px] bg-[#07030f] border-4 border-white/5 rounded-2xl overflow-hidden shadow-2xl">
          {/* Main Puzzle Interactive Grid */}
          {!isShowingPreview && (
            <div
              className="w-full h-full grid gap-[2px]"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: numPieces }).map((_, slotIndex) => {
                // Find matching piece targeting this current visual slot index
                const piece = pieces.find((p) => p.currentIndex === slotIndex);
                if (!piece) return <div key={slotIndex} className="bg-white/5" />;

                // Calculate CSS background position percentage coords for carving parts from single image
                const px = (piece.id % gridSize) * (100 / (gridSize - 1));
                const py = Math.floor(piece.id / gridSize) * (100 / (gridSize - 1));

                const isSelected = selectedPieceId === piece.id;

                return (
                  <motion.div
                    key={piece.id}
                    layoutId={`puzzle-piece-${piece.id}`}
                    onClick={() => handlePieceClick(piece)}
                    className={`relative w-full h-full cursor-pointer overflow-hidden transition-all duration-300 ${
                      isSelected
                        ? "ring-2 ring-[#ff4d8d] scale-[0.96] z-10 box-glow-pink"
                        : "hover:brightness-110 active:scale-[0.98]"
                    }`}
                    style={{
                      backgroundImage: `url(${settings.imageUrl})`,
                      backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
                      backgroundPosition: `${px}% ${py}%`,
                      filter: solved ? "none" : isSelected ? "contrast(1.15) brightness(1.1)" : "brightness(0.95)",
                    }}
                  >
                    {/* Visual numbers on Easy difficulty to aid */}
                    {!solved && settings.difficulty === "easy" && (
                      <div className="absolute top-1 left-2 px-1.5 py-0.5 bg-black/40 text-[9px] font-mono text-white rounded">
                        {piece.id + 1}
                      </div>
                    )}

                    {/* Check if piece is in perfectly correct coordinate to show subtle glow mark */}
                    {!solved && piece.id === piece.currentIndex && (
                      <div className="absolute bottom-1 right-2 w-1.5 h-1.5 rounded-full bg-emerald-400 opacity-60 box-glow-pink pointer-events-none" />
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Model Full Preview Overlay */}
          {isShowingPreview && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 w-full h-full"
              style={{
                backgroundImage: `url(${settings.imageUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
          )}

          {/* Solved Superimposed Celebration Screen */}
          {solved && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 text-white"
            >
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/40 rounded-full flex items-center justify-center text-emerald-400 mb-4 animate-bounce">
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-display font-medium mb-1 text-glow-pink">Perfect Alignment! ❤️</h3>
              <p className="text-xs font-sans font-light text-pink-100/70 mb-4">
                Our timeline memory has stabilized beautifully. Proceeding to the next milestone...
              </p>
              <div className="flex items-center gap-1 text-[10px] font-mono text-[#ff79b0] uppercase tracking-widest animate-pulse">
                <Sparkles className="w-3 h-3 text-[#ff4d8d]" />
                <span>UNIVERSE RE-SYNCHRONIZING</span>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
