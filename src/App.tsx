import { useState, useEffect } from "react";
import { useDb } from "./hooks/useDb";
import { BackgroundWorld } from "./components/BackgroundWorld";
import { HeartGalaxy } from "./components/HeartGalaxy";
import { RomanticGarden } from "./components/RomanticGarden";
import { DobLock } from "./components/DobLock";
import { ShayariPopups } from "./components/ShayariPopups";
import { ImagePuzzle } from "./components/ImagePuzzle";
import { LoveTimeline } from "./components/LoveTimeline";
import { LoveLetterSection } from "./components/LoveLetterSection";
import { MemoryGallery } from "./components/MemoryGallery";
import { MusicPlayerController } from "./components/MusicPlayerController";
import { AdminPanel } from "./components/AdminPanel";
import { LoginPage } from "./components/LoginPage";
import { ConfettiFireworks } from "./components/ConfettiFireworks";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Sparkles, Volume2, Star, Compass, AlertCircle, LogOut } from "lucide-react";

export default function App() {
  const { db, loading, error, updateDbSection, resetDb } = useDb();

  // Navigation route tracker
  const [isAdminRoute, setIsAdminRoute] = useState(false);

  // Experience entry states
  const [hasEntered, setHasEntered] = useState(false);
  const [unlockedMemories, setUnlockedMemories] = useState(false);
  const [puzzleSolved, setPuzzleSolved] = useState(false);
  const [showFireworks, setShowFireworks] = useState(false);
  const [userInteracted, setUserInteracted] = useState<boolean>(() => {
    return sessionStorage.getItem("current_item_user") !== null;
  });

  // Session authentication states
  const [currentUser, setCurrentUser] = useState<any>(() => {
    try {
      const saved = sessionStorage.getItem("current_item_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return sessionStorage.getItem("admin_logged_in") === "true";
  });

  const handleLoginSuccess = (role: "admin" | "user", user?: any) => {
    if (role === "admin") {
      setIsAdminLoggedIn(true);
      sessionStorage.setItem("admin_logged_in", "true");
    } else if (role === "user" && user) {
      setCurrentUser(user);
      setUserInteracted(true);
      sessionStorage.setItem("current_item_user", JSON.stringify(user));
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAdminLoggedIn(false);
    setHasEntered(false);
    sessionStorage.removeItem("current_item_user");
    sessionStorage.removeItem("admin_logged_in");
    window.history.pushState({}, "", "/");
  };

  // Active section tracker for context music transfers
  const [activeSectionName, setActiveSectionName] = useState<'global' | 'galaxy' | 'garden' | 'puzzle' | 'letters' | 'finale'>('global');

  // Surprise mode states
  const [surpriseLocalToggle, setSurpriseLocalToggle] = useState(false);

  // Float notifications love notes lists
  const [activeLoveNotifications, setActiveLoveNotifications] = useState<string[]>([]);

  // Monitor path routing at load and changes
  useEffect(() => {
    const checkPath = () => {
      setIsAdminRoute(window.location.pathname.startsWith("/admin"));
    };
    checkPath();
    window.addEventListener("popstate", checkPath);
    return () => window.removeEventListener("popstate", checkPath);
  }, []);

  // Monitor scrolling active sections to crossfade music assignments
  useEffect(() => {
    if (!hasEntered || isAdminRoute) return;

    const handleScroll = () => {
      const scrollPos = window.scrollY + 250;
      
      const galaxySec = document.getElementById("section-galaxy");
      const gardenSec = document.getElementById("section-garden");
      const puzzleSec = document.getElementById("section-puzzle");
      const letterSec = document.getElementById("section-letters");
      const footerSec = document.getElementById("section-footer");

      if (footerSec && scrollPos >= footerSec.offsetTop) {
        setActiveSectionName('finale');
      } else if (letterSec && scrollPos >= letterSec.offsetTop) {
        setActiveSectionName('letters');
      } else if (puzzleSec && scrollPos >= puzzleSec.offsetTop) {
        setActiveSectionName('puzzle');
      } else if (gardenSec && scrollPos >= gardenSec.offsetTop) {
        setActiveSectionName('garden');
      } else if (galaxySec && scrollPos >= galaxySec.offsetTop) {
        setActiveSectionName('galaxy');
      } else {
        setActiveSectionName('global');
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasEntered, isAdminRoute]);

  // Handle entering the heart universe
  const handleEnterUniverse = () => {
    setHasEntered(true);
    setUserInteracted(true);

    // Initial audio heartbeat hum
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.setValueAtTime(55, audioCtx.currentTime); // Deep hum
      gain.gain.setValueAtTime(0.6, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.8);
    } catch (e) {}
  };

  // Puzzle success trigger callback
  const handlePuzzleSuccess = () => {
    setPuzzleSolved(true);
    setShowFireworks(true);
    
    // Play celebratory climax sound notes
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(329.63, ctx.currentTime); // E4
      osc.frequency.setValueAtTime(440.00, ctx.currentTime + 0.15); // A4
      osc.frequency.setValueAtTime(554.37, ctx.currentTime + 0.3); // C#5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.45); // E5
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch (e) {}

    // Disable fireworks after 6 seconds
    setTimeout(() => {
      setShowFireworks(false);
    }, 6000);
  };

  // General click trigger heart sparkles/force bloom
  const triggerGlowExplosion = () => {
    setShowFireworks(true);
    setTimeout(() => setShowFireworks(false), 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07030f] flex flex-col items-center justify-center font-sans">
        <div className="relative w-16 h-16 rounded-full border-t-2 border-[#ff4d8d] animate-spin flex items-center justify-center" id="loader-spinner">
          <Heart className="w-5 h-5 text-pink-300 animate-pulse" />
        </div>
        <p className="text-xs font-mono text-white/40 uppercase tracking-widest mt-4">
          Aligning Multiverse Coordinates...
        </p>
      </div>
    );
  }

  if (error || !db) {
    return (
      <div className="min-h-screen bg-[#07030f] flex flex-col items-center justify-center font-sans p-6">
        <AlertCircle className="w-12 h-12 text-red-400 mb-4 animate-bounce" id="error-alert-icon" />
        <h2 className="text-lg font-semibold text-white mb-2">Systems Misalignment</h2>
        <p className="text-sm text-white/50 text-center max-w-sm mb-6">{error || "Failed to load database config file."}</p>
        <button
          id="error-reset-db-btn"
          onClick={async () => {
            await resetDb();
            window.location.reload();
          }}
          className="px-5 py-2 rounded-xl bg-white/5 text-xs font-mono border border-white/10 hover:bg-white/10 text-white cursor-pointer"
        >
          Reset default credentials
        </button>
      </div>
    );
  }

  // Router layout - ADMIN ROUTE (Unifies under admin logged-in session state)
  if (isAdminLoggedIn) {
    return (
      <AdminPanel db={db} onUpdateSection={updateDbSection} onReset={resetDb} isPreAuthenticated={true} onLogout={handleLogout} />
    );
  }

  // Router layout - UNIFIED LOGIN GATE (Demanded for all unauthenticated visitors)
  if (!currentUser) {
    return (
      <LoginPage db={db} onLoginSuccess={handleLoginSuccess} />
    );
  }

  // Router layout - VISITORS EXPERIENCES LANDING PAGE Intro screen
  if (!hasEntered) {
    return (
      <div className="fixed inset-0 z-50 bg-[#07030f] md:backdrop-brightness-75 flex flex-col items-center justify-center overflow-hidden font-sans select-none" id="landing-black-screen" style={{ background: "radial-gradient(circle at 50% 50%, #1a1030 0%, #07030f 100%)" }}>
        {/* Sleek Theme Ambient Violet/Pink Nebulas */}
        <div className="nebula absolute rounded-full filter blur-[100px] opacity-40 pointer-events-none w-[500px] h-[500px] bg-[#251545] -top-32 -left-32 animate-slow-pulse"></div>
        <div className="nebula absolute rounded-full filter blur-[120px] opacity-20 pointer-events-none w-[450px] h-[450px] bg-[#ff4d8d] -bottom-32 -right-32"></div>

        {/* Floating Petal Accents */}
        <div className="petal top-24 left-[15%]"></div>
        <div className="petal top-64 left-[80%] animate-romantic-float" style={{ animationDelay: "1s" }}></div>
        <div className="petal bottom-36 left-[8%]"></div>
        <div className="petal bottom-24 left-[85%] animate-romantic-float" style={{ animationDelay: "2.5s" }}></div>

        {/* Elegant Header Area */}
        <header className="absolute top-0 w-full p-8 md:p-10 flex justify-between items-center z-10">
          <div className="flex flex-col text-left">
            <span className="text-[9px] uppercase tracking-[0.4em] text-[#ff79b0]/80 mb-1 font-mono">A Universe For You</span>
            <span className="serif text-lg md:text-2xl tracking-widest font-light text-pink-50 text-glow-pink">
              {db.settings.currentUniverseName.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <div className="flex gap-[3px] h-4 items-end opacity-70">
              <div className="w-[2px] h-3 bg-[#ff4d8d] animate-[pulse_1s_infinite_200ms]"></div>
              <div className="w-[2px] h-4 bg-[#ff4d8d] animate-[pulse_1.2s_infinite]"></div>
              <div className="w-[2px] h-2 bg-[#ff4d8d] animate-[pulse_0.8s_infinite_400ms]"></div>
              <div className="w-[2px] h-5 bg-[#ff4d8d] animate-[pulse_1.5s_infinite_100ms]"></div>
              <div className="w-[2px] h-3 bg-[#ff4d8d] animate-[pulse_1.1s_infinite_300ms]"></div>
            </div>
            <button 
              onClick={handleLogout}
              className="glass px-4 py-1.5 rounded-full text-[9px] uppercase tracking-widest text-[#ff79b0] hover:bg-white/5 hover:text-white transition-all duration-300 cursor-pointer flex items-center gap-1.5"
              id="header-signout"
            >
              <LogOut className="w-2.5 h-2.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Left Vertical Chapter Indicator */}
        <div className="absolute left-6 md:left-10 h-full flex flex-col justify-center gap-20 opacity-30 select-none z-10 pointer-events-none">
          <div className="rotate-180 flex items-center gap-4" style={{ writingMode: "vertical-rl" }}>
            <span className="text-[9px] uppercase tracking-[0.5em] font-mono text-pink-100">Chapter 01: The Awakening</span>
            <div className="w-[1px] h-16 bg-white/40"></div>
          </div>
        </div>

        {/* Right Floating Fragment Card badge */}
        <div className="absolute top-1/4 right-[8%] md:right-[15%] glass p-3 rounded-xl flex items-center gap-3 animate-bounce pointer-events-none opacity-45 z-10" style={{ animationDuration: "5s" }}>
          <div className="w-1.5 h-1.5 rounded-full bg-[#ff4d8d] shadow-[0_0_8px_#ff4d8d] animate-pulse"></div>
          <span className="text-[9px] uppercase tracking-widest font-mono text-pink-200">Shayari Fragment #104</span>
        </div>

        {/* Cinematic Main Stage */}
        <main className="relative z-10 flex flex-col items-center text-center max-w-2xl px-6">
          <div className="mb-10 relative h-56 w-56 md:h-64 md:w-64 flex items-center justify-center">
            {/* Concentric rings pulsing subtly */}
            <div className="absolute w-full h-full border border-[#ff4d8d]/15 rounded-full animate-slow-pulse"></div>
            <div className="absolute w-5/6 h-5/6 border border-[#ff4d8d]/5 rounded-full"></div>
            <div className="absolute w-[75%] h-[75%] border border-[#ff4d8d]/10 rounded-full animate_pulse"></div>
            
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
              className="heart-pulse z-10"
            >
              <svg className="w-24 h-24 md:w-28 md:h-28 fill-[#ff4d8d]" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </motion.div>
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.3 }}
            className="serif text-3xl md:text-5xl mb-6 leading-tight italic text-pink-50 glow-text"
          >
            "Someone special created this universe for you, {currentUser.displayName}"
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ duration: 1.2, delay: 0.7 }}
            className="text-sm md:text-base font-light text-white/80 mb-10 tracking-widest max-w-md uppercase leading-relaxed font-sans"
          >
            {currentUser.customMessage || "Your journey through our shared memories begins here. Every star is a moment, every atom is a feeling."}
          </motion.p>

          <motion.button
            id="enter-universe-heart-btn"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.0, delay: 1.1 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleEnterUniverse}
            className="group relative glass px-12 py-4 md:py-5 rounded-full transition-all duration-300 hover:bg-white/10 active:opacity-90 overflow-hidden cursor-pointer shadow-[0_0_30px_rgba(255,77,141,0.2)]"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#ff4d8d] to-[#ff79b0] opacity-0 group-hover:opacity-15 transition-opacity duration-300"></div>
            <span className="relative text-xs md:text-sm uppercase tracking-[0.3em] font-semibold text-white flex items-center gap-2">
              <Heart className="w-3.5 h-3.5 fill-white text-[#ff4d8d]" />
              <span>Enter My Heart</span>
            </span>
          </motion.button>
        </main>

        {/* Beautiful Footer Indicators */}
        <footer className="absolute bottom-6 md:bottom-10 w-full px-8 md:px-10 flex flex-col md:flex-row justify-between items-center gap-4 z-10 pointer-events-none select-none text-white font-sans">
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase tracking-widest opacity-40 font-mono">Memory Sync:</span>
            <div className="w-32 h-[1px] bg-white/10 relative">
              <div className="absolute top-0 left-0 w-1/3 h-full bg-[#ff4d8d] shadow-[0_0_8px_#ff4d8d]"></div>
            </div>
            <span className="text-[10px] text-[#ff4d8d] font-bold font-mono">33%</span>
          </div>

          <div className="flex gap-6 md:gap-8">
            <div className="text-center">
              <span className="block text-[9px] opacity-40 uppercase mb-1 font-mono">Distance</span>
              <span className="text-xs md:text-sm serif text-pink-100 tracking-wider">0.00 KM</span>
            </div>
            <div className="text-center">
              <span className="block text-[9px] opacity-40 uppercase mb-1 font-mono">Frequency</span>
              <span className="text-xs md:text-sm serif text-pink-100 tracking-wider">432 Hz</span>
            </div>
            <div className="text-center">
              <span className="block text-[9px] opacity-40 uppercase mb-1 font-mono">Feeling</span>
              <span className="text-xs md:text-sm serif italic text-[#ff79b0] font-bold tracking-wider">Forever</span>
            </div>
          </div>
        </footer>

        {/* Play user track immediately on successful login / landing portal */}
        {db.music.length > 0 && (
          <MusicPlayerController
            tracks={db.music}
            activeSection={activeSectionName}
            userInteracted={userInteracted}
          />
        )}
      </div>
    );
  }

  const isSurpriseModeActive = db.settings.surpriseModeEnabled || surpriseLocalToggle;

  return (
    <div className="min-h-screen bg-[#07030f] relative overflow-hidden flex flex-col select-none md:select-text" id="interactive-sensory-experience">
      {/* Absolute Persistent universe canvas */}
      <BackgroundWorld surpriseMode={isSurpriseModeActive} />

      {/* Floating Sparkles and Congratulations */}
      <ConfettiFireworks active={showFireworks} />

      {/* Luxury Cinematic Header Banner */}
      <header className="sticky top-0 left-0 w-full z-40 bg-[#07030f]/30 backdrop-blur-md border-b border-white/5 py-4 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-[#ff4d8d] fill-[#ff4d8d] animate-pulse" />
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-glow-pink">
            {db.settings.currentUniverseName}
          </span>
          {isSurpriseModeActive && (
            <span className="text-[9px] font-mono bg-[#ffd700]/10 text-[#ffd700] px-2 py-0.5 rounded-full border border-[#ffd700]/30 animate-pulse">
              GOLD GLOW ACTIVE
            </span>
          )}
        </div>

        {/* Global toggles */}
        <div className="flex items-center gap-3">
          {/* Section Indicator info */}
          <span className="hidden md:inline text-[9px] font-mono text-white/40 uppercase tracking-widest">
            Coordinate: {activeSectionName}
          </span>

          {/* Golden Climax Sparkle Storm Toggle */}
          <button
            id="local-suprise-mode-toggle"
            onClick={() => {
              setSurpriseLocalToggle(!surpriseLocalToggle);
              triggerGlowExplosion();
            }}
            className={`px-3 py-1.5 rounded-full border text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              isSurpriseModeActive
                ? "bg-[#ffd700]/10 text-[#ffd700] border-[#ffd700]/40 box-glow-pink"
                : "bg-white/5 text-white/50 border-white/5 hover:text-white"
            }`}
            title="Ignite golden hearts and flower dust storm!"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Surprise Storm</span>
          </button>

          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-full border border-white/5 bg-white/5 hover:bg-[#ff4d8d]/10 text-[10px] font-mono text-white/55 hover:text-[#ff4d8d] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all"
            title="Sign out of your session"
          >
            <LogOut className="w-3 h-3" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Multi-section experiential viewport */}
      <main className="flex-1 w-full flex flex-col gap-10 scroll-smooth pb-28">
        
        {/* Section 1: HEART GALAXY */}
        <section id="section-galaxy" className="min-h-screen flex items-center justify-center w-full">
          <HeartGalaxy centerText={db.letters[0]?.title || "My Soulmate"} universeName={db.settings.currentUniverseName} />
        </section>

        {/* Section 2: ROMANTIC GARDEN */}
        <section id="section-garden" className="min-h-screen flex items-center justify-center w-full">
          <RomanticGarden />
        </section>

        {/* Section 3: DOB LOCK SCREEN COORDINATES */}
        <section id="section-doblock" className="py-12 flex items-center justify-center w-full">
          {!unlockedMemories ? (
            <DobLock settings={db.dobLock} onUnlock={() => { setUnlockedMemories(true); triggerGlowExplosion(); }} />
          ) : (
            <div className="p-8 border border-emerald-500/20 bg-emerald-500/5 rounded-3xl max-w-sm text-center mx-auto box-glow-pink">
              <span className="text-3xl mb-4 block">🔓</span>
              <h4 className="text-md font-display font-medium text-white mb-2">Secrets unlocked successfully!</h4>
              <p className="text-xs text-white/60">The core database coordinates have aligned. Keep scrolling my love.</p>
            </div>
          )}
        </section>

        {/* SECTIONS 4-8: UNLOCKED CONTENT */}
        {unlockedMemories && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0 }}
            className="flex flex-col gap-16"
          >
            {/* Background Shayari popup monitor loop */}
            <ShayariPopups popupsList={db.popups} triggerForceBloom={triggerGlowExplosion} />

            {/* Section 5: IMAGE PUZZLE */}
            <section id="section-puzzle" className="min-h-screen flex items-center justify-center w-full">
              <ImagePuzzle settings={db.puzzle} onSuccess={handlePuzzleSuccess} />
            </section>

            {/* Section 6: LOVE TIMELINE */}
            <section id="section-timeline" className="min-h-screen flex items-center justify-center w-full">
              <LoveTimeline memories={db.timeline} />
            </section>

            {/* Section 7: LOVE LETTER */}
            <section id="section-letters" className="min-h-screen flex items-center justify-center w-full">
              <LoveLetterSection letters={db.letters} onEnvelopeOpen={triggerGlowExplosion} />
            </section>

            {/* Section 8: MEMORY GALLERY */}
            <section id="section-gallery" className="min-h-screen flex items-center justify-center w-full">
              <MemoryGallery images={db.gallery} />
            </section>

            {/* Section 12: Final message Climax Surprises */}
            <section id="section-footer" className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-gradient-to-t from-[#12071f] via-transparent to-transparent relative">
              <div className="absolute top-[40px] left-1/2 -translate-x-1/2 w-80 h-80 bg-pink-500/10 rounded-full blur-[80px]" />

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2 }}
                className="max-w-2xl px-6 py-12 rounded-3xl border border-[#ff4d8d]/30 bg-[#12071f]/80 backdrop-blur-2xl box-glow-pink relative flex flex-col items-center shadow-[0_0_30px_rgba(255,77,141,0.25)]"
              >
                {/* Glowing border overlays */}
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#ff4d8d]/40 to-transparent" />

                <div className="w-16 h-16 rounded-full bg-[#ff4d8d]/10 border border-[#ff4d8d]/30 flex items-center justify-center text-[#ff4d8d] mb-6 shadow-[0_0_20px_rgba(255,77,141,0.3)] animate-bounce">
                  <Star className="w-8 h-8 fill-[#ff4d8d]" />
                </div>

                <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#ff79b0] mb-4">
                  The Final Milestone • Cosmic Climax
                </span>

                <h3 className="text-2xl md:text-3xl font-display font-medium text-white mb-6 text-glow-pink leading-normal tracking-tight">
                  Our Forever Sanctuary stabilized
                </h3>

                <p className="text-base md:text-lg font-serif italic text-pink-200 leading-loose text-glow-white whitespace-pre-line tracking-wide">
                  "{db.settings.finalMessage}"
                </p>

                <div className="flex items-center gap-1.5 text-[10px] font-mono text-white/30 uppercase tracking-widest mt-8 border-t border-white/5 pt-6 w-full justify-center">
                  <Heart className="w-3.5 h-3.5 text-[#ff4d8d] fill-[#ff4d8d]" />
                  <span>Starlight Coordinates Stabilized Permanently</span>
                </div>
              </motion.div>
            </section>
          </motion.div>
        )}
      </main>

      {/* SECTION 9: ADVANCED FLOATING MUSIC CONTROLLER */}
      {db.music.length > 0 && (
        <MusicPlayerController
          tracks={db.music}
          activeSection={activeSectionName}
          userInteracted={userInteracted}
        />
      )}
    </div>
  );
}
