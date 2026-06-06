import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Lock, Heart, CheckCircle, AlertCircle, KeyRound, CalendarDays } from "lucide-react";
import { DobLockSettings } from "../types";

interface DobLockProps {
  settings: DobLockSettings;
  onUnlock: () => void;
}

export const DobLock: React.FC<DobLockProps> = ({ settings, onUnlock }) => {
  const [usePasscode, setUsePasscode] = useState(false);
  const [dobVal, setDobVal] = useState("");
  const [passcodeVal, setPasscodeVal] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [shake, setShake] = useState(false);
  const [statusText, setStatusText] = useState("Locked Area • Enter secrets to access");
  const [lockedOut, setLockedOut] = useState(false);
  const [unlockedState, setUnlockedState] = useState(false);

  const handleValidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (lockedOut || unlockedState) return;

    let isSuccess = false;

    if (usePasscode) {
      if (passcodeVal.trim() === settings.customPasscode) {
        isSuccess = true;
      }
    } else {
      // Clean dates to compare
      if (dobVal === settings.dob) {
        isSuccess = true;
      }
    }

    if (isSuccess) {
      setUnlockedState(true);
      setStatusText(settings.successMessage);
      setTimeout(() => {
        onUnlock();
      }, 2000);
    } else {
      setShake(true);
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      setStatusText(settings.failureMessage);

      // Simple shake timeout
      setTimeout(() => setShake(false), 6000);

      // Lockout check
      if (settings.isEnabled && nextAttempts >= settings.attemptsAllowed) {
        setLockedOut(true);
        setStatusText("Sanctuary locked due to too many coordinates misalignment.");
      }
    }
  };

  return (
    <div className="relative w-full py-16 px-4 flex flex-col items-center justify-center bg-transparent" id="dob-lock-root">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-pink-500/5 rounded-full blur-[80px] pointer-events-none" />

      <motion.div
        animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 rounded-3xl glass box-glow-pink flex flex-col items-center relative"
      >
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#ff4d8d]/30 to-transparent" />

        {/* Dynamic Status Icon */}
        <AnimatePresence mode="wait">
          {unlockedState ? (
            <motion.div
              key="unlocked"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-6 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
            >
              <CheckCircle className="w-8 h-8" />
            </motion.div>
          ) : lockedOut ? (
            <motion.div
              key="lockedout"
              initial={{ scale: 0 }}
              className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mb-6"
            >
              <AlertCircle className="w-8 h-8" />
            </motion.div>
          ) : (
            <motion.div
              key="locked"
              className="w-16 h-16 rounded-full bg-[#ff4d8d]/10 border border-[#ff4d8d]/20 flex items-center justify-center text-[#ff4d8d] mb-6 shadow-[0_0_20px_rgba(255,77,141,0.2)]"
            >
              <Lock className="w-7 h-7" />
            </motion.div>
          )}
        </AnimatePresence>

        <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#ff79b0] mb-2 block text-center">
          Section III • Coordinate Lock
        </span>

        <h3 className="text-xl md:text-2xl font-display font-medium text-white mb-2 text-center text-glow-pink">
          "A memory is waiting for you..."
        </h3>

        <p className={`text-sm font-sans font-light text-center mb-6 leading-relaxed ${unlockedState ? 'text-emerald-400 font-normal' : 'text-pink-100/70'}`}>
          {statusText}
        </p>

        {/* Toggle Mode */}
        {!unlockedState && !lockedOut && (
          <div className="flex gap-4 p-1 bg-white/5 rounded-full border border-white/5 mb-6 text-xs">
            <button
              id="unlock-mode-dob"
              type="button"
              onClick={() => { setUsePasscode(false); setStatusText("Locked Area • Enter secrets to access"); }}
              className={`px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all ${
                !usePasscode ? "bg-[#ff4d8d] text-white font-medium" : "text-white/60 hover:text-white"
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Use Birthdate</span>
            </button>
            <button
              id="unlock-mode-passcode"
              type="button"
              onClick={() => { setUsePasscode(true); setStatusText("Locked Area • Enter secrets to access"); }}
              className={`px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all ${
                usePasscode ? "bg-[#ff4d8d] text-white font-medium" : "text-white/60 hover:text-white"
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Use Passcode</span>
            </button>
          </div>
        )}

        {/* Lock Form */}
        {!unlockedState && !lockedOut && (
          <form onSubmit={handleValidate} className="w-full flex flex-col gap-4">
            {usePasscode ? (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono text-white/50 tracking-wider">Secret Love Code</label>
                <input
                  id="passcode-input"
                  type="password"
                  required
                  placeholder="Enter Passcode (e.g. 143)"
                  value={passcodeVal}
                  onChange={(e) => setPasscodeVal(e.target.value)}
                  className="w-full px-5 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 text-center tracking-widest focus:outline-none focus:border-[#ff4d8d] focus:ring-1 focus:ring-[#ff4d8d] transition-all"
                />
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono text-white/50 tracking-wider">Birthdate of Your Special One</label>
                <input
                  id="dob-input"
                  type="date"
                  required
                  value={dobVal}
                  onChange={(e) => setDobVal(e.target.value)}
                  className="w-full px-5 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 text-center focus:outline-none focus:border-[#ff4d8d] focus:ring-1 focus:ring-[#ff4d8d] transition-all"
                />
              </div>
            )}

            <button
              id="unlock-submit-btn"
              type="submit"
              className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-[#ff4d8d] to-[#ff79b0] text-white font-semibold flex items-center justify-center gap-2 border border-white/10 shadow-[0_0_20px_rgba(255,77,141,0.3)] hover:opacity-90 active:scale-95 transition-all"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>Align Coordinates</span>
            </button>

            {attempts > 0 && (
              <span className="text-center text-[11px] font-mono text-white/40 block mt-1">
                Attempt {attempts} of {settings.attemptsAllowed}
              </span>
            )}
          </form>
        )}

        {/* Lockout locked state */}
        {lockedOut && (
          <div className="w-full p-4 border border-red-500/20 bg-red-500/5 rounded-xl text-center text-xs text-red-300 flex flex-col gap-2">
            <span>Too many incorrect coordinate setups! Secret lock active.</span>
            <button
              id="reset-lockout-bypass"
              onClick={() => {
                setAttempts(0);
                setLockedOut(false);
                setStatusText("Coordinates reset. Be careful this time.");
              }}
              className="text-white underline hover:opacity-85 font-mono text-[10px]"
            >
              Reset Locking State (Admin Bypass)
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
