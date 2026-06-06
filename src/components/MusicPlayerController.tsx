import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Volume1,
  Shuffle,
  Repeat,
  Music,
  Disc,
  Heart,
  Sliders,
} from "lucide-react";
import { MusicTrack } from "../types";

interface MusicPlayerControllerProps {
  tracks: MusicTrack[];
  activeSection: 'global' | 'galaxy' | 'garden' | 'puzzle' | 'letters' | 'finale';
  userInteracted: boolean;
}

export const MusicPlayerController: React.FC<MusicPlayerControllerProps> = ({
  tracks,
  activeSection,
  userInteracted,
}) => {
  const [activeTracksList, setActiveTracksList] = useState<MusicTrack[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(60); // Percentage 0 - 100
  const [isMuted, setIsMuted] = useState(false);
  const [loopState, setLoopState] = useState(true);
  const [shuffleState, setShuffleState] = useState(false);
  const [showVolumePopup, setShowVolumePopup] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const visualizerCanvasRef = useRef<HTMLCanvasElement>(null);
  const volumeFadeInterval = useRef<any>(null);

  // Clean up audio on unmount completely! No orphan audio.
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
    };
  }, []);

  // Filter only active tracks
  useEffect(() => {
    const list = tracks.filter((t) => t.isActive);
    setActiveTracksList(list);
  }, [tracks]);

  const currentTrack = activeTracksList[currentTrackIndex] || activeTracksList[0];

  // Section-Based Music assignment changes!
  useEffect(() => {
    if (activeTracksList.length === 0) return;

    // Check if there is a track assigned explicitly to this active section
    const sectionTrackIndex = activeTracksList.findIndex((t) => t.assignedSection === activeSection);
    
    // If found, perform a smooth crossfade into the section-assigned track!
    if (sectionTrackIndex !== -1 && sectionTrackIndex !== currentTrackIndex) {
      crossfadeToTrack(sectionTrackIndex);
    }
  }, [activeSection, activeTracksList]);

  // Smooth Crossfade Logic
  const crossfadeToTrack = (targetIndex: number) => {
    if (!audioRef.current) return;

    let currentVol = volume;
    const fadeOutSteps = 10;
    const intervalTime = 150; // Fade out in ~1.5s
    let step = 0;

    // Clear any previous fades running
    if (volumeFadeInterval.current) {
      clearInterval(volumeFadeInterval.current);
    }

    volumeFadeInterval.current = setInterval(() => {
      if (!audioRef.current) {
        clearInterval(volumeFadeInterval.current);
        return;
      }

      step++;
      const nextVol = Math.max(0, currentVol * (1 - step / fadeOutSteps));
      audioRef.current.volume = (nextVol / 100) * (isMuted ? 0 : 1);

      if (step >= fadeOutSteps) {
        clearInterval(volumeFadeInterval.current);
        
        // Swap track indices
        setCurrentTrackIndex(targetIndex);
        
        // Start fade back in
        setTimeout(() => {
          fadeInNewTrack();
        }, 100);
      }
    }, intervalTime);
  };

  const fadeInNewTrack = () => {
    if (!audioRef.current) return;

    let targetVol = volume;
    let currentVol = 0;
    const fadeInSteps = 10;
    const intervalTime = 120; // Fade in ~1.2s
    let step = 0;

    if (volumeFadeInterval.current) {
      clearInterval(volumeFadeInterval.current);
    }

    volumeFadeInterval.current = setInterval(() => {
      if (!audioRef.current) {
        clearInterval(volumeFadeInterval.current);
        return;
      }

      step++;
      currentVol = targetVol * (step / fadeInSteps);
      audioRef.current.volume = (currentVol / 100) * (isMuted ? 0 : 1);

      if (step >= fadeInSteps) {
        clearInterval(volumeFadeInterval.current);
      }
    }, intervalTime);
  };

  // Start play once first interaction occurs
  useEffect(() => {
    if (userInteracted && currentTrack) {
      setIsPlaying(true);
    }
  }, [userInteracted]);

  // Sync playback element
  useEffect(() => {
    if (!currentTrack) return;

    if (!audioRef.current) {
      audioRef.current = new Audio(currentTrack.fileUrl);
    } else {
      audioRef.current.src = currentTrack.fileUrl;
    }

    audioRef.current.loop = loopState;
    audioRef.current.volume = (volume / 100) * (isMuted ? 0 : 1);

    if (isPlaying) {
      audioRef.current.play().catch((err) => {
        console.log("Device gesture restriction, awaiting touch", err);
        setIsPlaying(false);
      });
    }

    // Audio end tracking
    const handleEnd = () => {
      if (loopState) {
        audioRef.current?.play().catch(() => {});
      } else {
        handleNext();
      }
    };

    audioRef.current.addEventListener("ended", handleEnd);

    return () => {
      audioRef.current?.removeEventListener("ended", handleEnd);
    };
  }, [currentTrackIndex, currentTrack]);

  // Volume adjuster element state
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = (volume / 100) * (isMuted ? 0 : 1);
    }
  }, [volume, isMuted]);

  // Play Pause synchronizer click
  useEffect(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (activeTracksList.length === 0) return;
    if (shuffleState) {
      const rand = Math.floor(Math.random() * activeTracksList.length);
      setCurrentTrackIndex(rand);
    } else {
      setCurrentTrackIndex((prev) => (prev + 1) % activeTracksList.length);
    }
    setIsPlaying(true);
  };

  const handlePrev = () => {
    if (activeTracksList.length === 0) return;
    setCurrentTrackIndex((prev) => (prev === 0 ? activeTracksList.length - 1 : prev - 1));
    setIsPlaying(true);
  };

  // Quick Preset levels selector (25%, 60%, 100%)
  const setVolumeLevelPreset = (level: "low" | "medium" | "high") => {
    let target = 60;
    if (level === "low") target = 25;
    else if (level === "high") target = 100;

    // Smooth preset linear transitions
    let startVol = volume;
    let step = 0;
    const interval = setInterval(() => {
      step++;
      const currentStepVal = startVol + ((target - startVol) * step) / 5;
      setVolume(Math.round(currentStepVal));
      if (step >= 5) {
        clearInterval(interval);
      }
    }, 50);
  };

  // Simulated Custom Canvas visualizer reacting in sync with track play state
  useEffect(() => {
    const canvas = visualizerCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = 60);
    let height = (canvas.height = 36);

    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Simple visualizer lines mapping
      const bars = 5;
      const spacing = 4;
      const barWidth = 3;

      phase += 0.15;

      for (let i = 0; i < bars; i++) {
        // Base frequency simulation calculations
        let amp = isPlaying ? Math.sin(phase + i * 1.5) * 12 + 16 : 3;
        // Adjust simulated amplitude based on volume setting
        amp *= volume / 100;

        const x = i * (barWidth + spacing) + 14;
        const y = height - amp;

        // Visual gradients
        const grad = ctx.createLinearGradient(0, height, 0, y);
        grad.addColorStop(0, "#ff4d8d");
        grad.addColorStop(1, "#ffd1e6");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, amp, [99]);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isPlaying, volume]);

  if (activeTracksList.length === 0 || !currentTrack) return null;

  return (
    <div className="fixed bottom-6 right-6 z-40" id="music-player-panel-container">
      {/* Expanded player UI */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="p-4 py-4 rounded-2xl glass box-glow-pink flex flex-col w-[280px] shadow-[0_0_30px_rgba(255,77,141,0.2)] md:w-[320px]"
        id="floating-music-player"
      >
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#ff4d8d]/30 to-transparent pointer-events-none" />

        {/* Current song card header details */}
        <div className="flex items-center gap-3.5 mb-3">
          <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 animate-slow-pulse">
            <img
              src={currentTrack.coverUrl}
              alt="Track Artwork"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover select-none ${isPlaying ? "animate-spin-slow" : ""}`}
            />
            {/* Center disc pointer */}
            <div className="absolute inset-0 m-auto w-2 h-2 rounded-full bg-[#12071f] border border-white/30" />
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-sans font-semibold text-white truncate text-glow-pink">
              {currentTrack.title}
            </h4>
            <p className="text-[10px] font-mono text-[#ff79b0]/80 truncate">
              {currentTrack.artist}
            </p>
          </div>

          {/* Canvas visualizer */}
          <canvas ref={visualizerCanvasRef} className="w-12 h-8 opacity-75" />
        </div>

        {/* Bottom Interactive Playback Control Layout */}
        <div className="flex items-center justify-between gap-1 border-t border-white/5 pt-2.5">
          {/* Loop widget toggle */}
          <button
            id="player-loop-toggle"
            onClick={() => setLoopState(!loopState)}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              loopState ? "text-[#ff4d8d]" : "text-white/20 hover:text-white/50"
            }`}
            title="Loop"
          >
            <Repeat className="w-4 h-4" />
          </button>

          {/* Shuffle widget toggle */}
          <button
            id="player-shuffle-toggle"
            onClick={() => setShuffleState(!shuffleState)}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              shuffleState ? "text-[#ff4d8d]" : "text-white/20 hover:text-white/50"
            }`}
            title="Shuffle"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          {/* Skip backwards widget */}
          <button
            id="player-prev-skip"
            onClick={handlePrev}
            className="p-1.5 rounded-lg text-white/60 hover:text-white active:scale-90 transition-all cursor-pointer"
            title="Previous Track"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Core play/pause central trigger */}
          <button
            id="player-play-pause-btn"
            onClick={handlePlayPause}
            className="w-8 h-8 rounded-full bg-[#ff4d8d] text-white flex items-center justify-center border border-white/10 active:scale-90 transition-all box-glow-pink cursor-pointer"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white relative left-0.5" />}
          </button>

          {/* Skip forwards widget */}
          <button
            id="player-next-skip"
            onClick={handleNext}
            className="p-1.5 rounded-lg text-white/60 hover:text-white active:scale-90 transition-all cursor-pointer"
            title="Next Track"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          {/* Mute and Volume controller selectors */}
          <div className="relative">
            <button
              id="player-volume-overlay-toggle"
              onClick={() => setShowVolumePopup(!showVolumePopup)}
              className="p-1.5 rounded-lg text-white/60 hover:text-white transition-colors cursor-pointer"
              title="Volume Configurations"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-red-400" />
              ) : volume < 50 ? (
                <Volume1 className="w-4 h-4 text-[#ff79b0]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#ff4d8d]" />
              )}
            </button>

            {/* Float Volume options popup panel */}
            <AnimatePresence>
              {showVolumePopup && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="absolute bottom-10 right-0 p-3 rounded-xl border border-white/10 bg-[#12071f] z-50 flex flex-col gap-2 shadow-2xl w-[150px]"
                >
                  <div className="flex justify-between items-center text-[10px] font-mono text-white/50 mb-1">
                    <span>Vol: {isMuted ? "Muted" : `${volume}%`}</span>
                    <button
                      id="volume-overlay-mute-btn"
                      onClick={() => setIsMuted(!isMuted)}
                      className="text-[#ff79b0] hover:underline"
                    >
                      {isMuted ? "Unmute" : "Mute"}
                    </button>
                  </div>

                  {/* Volume Slider */}
                  <input
                    id="volume-slider-input"
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => {
                      setVolume(parseInt(e.target.value));
                      setIsMuted(false);
                    }}
                    className="w-full accent-[#ff4d8d] h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
                  />

                  {/* Volume Level Presets Selector (Low/Medium/High) */}
                  <div className="grid grid-cols-3 gap-1 mt-1 text-[9px] text-center font-mono text-white">
                    <button
                      id="volume-preset-l"
                      type="button"
                      onClick={() => setVolumeLevelPreset("low")}
                      className="bg-white/5 hover:bg-white/10 py-1 rounded transition-colors"
                    >
                      LOW
                    </button>
                    <button
                      id="volume-preset-m"
                      type="button"
                      onClick={() => setVolumeLevelPreset("medium")}
                      className="bg-white/5 hover:bg-white/10 py-1 rounded transition-colors"
                    >
                      MED
                    </button>
                    <button
                      id="volume-preset-h"
                      type="button"
                      onClick={() => setVolumeLevelPreset("high")}
                      className="bg-white/5 hover:bg-white/10 py-1 rounded transition-colors"
                    >
                      HIGH
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
