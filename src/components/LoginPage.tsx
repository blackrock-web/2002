import React, { useState } from "react";
import { motion } from "motion/react";
import { Heart, Lock, Key, Sparkles, AlertCircle } from "lucide-react";
import { FullDatabase, UserRecord } from "../types";

interface LoginPageProps {
  db: FullDatabase;
  onLoginSuccess: (role: "admin" | "user", user?: UserRecord) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ db, onLoginSuccess }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    setTimeout(() => {
      const trimmedUser = username.trim().toLowerCase();

      // Check Administrative credentials
      if (trimmedUser === "admin" && (password === "forever" || password === "admin")) {
        onLoginSuccess("admin");
        setIsLoading(false);
        return;
      }

      // Check custom users configured in the database
      const usersList = db.users || [];
      const matchedUser = usersList.find(
        (u) => u.username.toLowerCase() === trimmedUser && u.password === password
      );

      if (matchedUser) {
        if (!matchedUser.isEnabled) {
          setErrorMsg("This access key has been suspended by the universe administrator.");
          setIsLoading(false);
          return;
        }
        onLoginSuccess("user", matchedUser);
      } else {
        setErrorMsg("Passcode coordinates incorrect. Access denied.");
      }
      setIsLoading(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#07030f] flex flex-col items-center justify-center p-4 font-sans select-none overflow-hidden" 
         id="unified-login-gate"
         style={{ background: "radial-gradient(circle at 50% 50%, #1a1030 0%, #07030f 100%)" }}>
      
      {/* Sleek Ambient Nebulas */}
      <div className="absolute rounded-full filter blur-[120px] opacity-25 pointer-events-none w-[400px] h-[350px] bg-[#ff4d8d] -top-24 -left-20" />
      <div className="absolute rounded-full filter blur-[140px] opacity-15 pointer-events-none w-[500px] h-[400px] bg-[#9333ea] -bottom-36 -right-24 animate-pulse" />

      {/* Login Container Box */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, type: "spring", damping: 20 }}
        className="w-full max-w-md p-8 md:p-10 rounded-3xl border border-white/5 bg-[#12071f]/50 backdrop-blur-2xl box-glow-pink flex flex-col items-center shadow-2xl relative"
      >
        {/* Top Floating Glow Accent Bar */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#ff4d8d]/30 to-transparent pointer-events-none" />

        {/* Brand Icon Badge */}
        <div className="w-14 h-14 bg-[#ff4d8d]/10 border border-[#ff4d8d]/20 rounded-full flex items-center justify-center text-[#ff4d8d] mb-6 shadow-[0_0_20px_rgba(255,77,141,0.15)] relative">
          <Heart className="w-6 h-6 fill-[#ff4d8d]/20 animate-pulse" />
          <Sparkles className="w-3.5 h-3.5 text-pink-300 absolute -top-1 -right-1 animate-ping" style={{ animationDuration: "3s" }} />
        </div>

        {/* Headlines */}
        <h2 className="text-2xl md:text-3xl font-display font-medium text-white mb-2 text-center text-glow-pink">
          Foreververse Sanctuary
        </h2>
        <p className="text-[10px] font-mono text-center text-[#ff79b0]/80 tracking-[0.25em] uppercase mb-8">
          Personal Passcode Access
        </p>

        {/* Input Form Fields */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <div className="flex flex-col gap-1.5 text-left">
            <span className="text-[10px] uppercase tracking-wider font-mono text-white/50 pl-1 leading-none">
              Access Username
            </span>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-white/30">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="login-username-input"
                type="text"
                required
                placeholder="Enter access username..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-11 pr-5 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 text-sm focus:outline-none focus:ring-1 focus:ring-[#ff4d8d] focus:border-[#ff4d8d]/80 transition-all font-sans"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <span className="text-[10px] uppercase tracking-wider font-mono text-white/50 pl-1 leading-none">
              Secret Passphrase Key
            </span>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-white/30">
                <Key className="w-4 h-4" />
              </span>
              <input
                id="login-password-input"
                type="password"
                required
                placeholder="••••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-5 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 text-sm focus:outline-none focus:ring-1 focus:ring-[#ff4d8d] focus:border-[#ff4d8d]/80 transition-all font-sans tracking-wide"
              />
            </div>
          </div>

          {/* Validation Warnings */}
          {errorMsg && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }} 
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs mt-1"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span className="leading-relaxed">{errorMsg}</span>
            </motion.div>
          )}

          {/* Submit Action Block */}
          <button
            id="login-submit-btn"
            type="submit"
            disabled={isLoading}
            className="w-full mt-4 py-3.5 rounded-xl bg-gradient-to-r from-[#ff4d8d] to-[#ff79b0] hover:opacity-95 text-white font-semibold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,77,141,0.2)] disabled:opacity-50 select-none active:scale-[0.98] transition-all cursor-pointer"
          >
            {isLoading ? (
              <span className="loader border-2 border-white/30 border-t-white w-4 h-4 rounded-full animate-spin" />
            ) : (
              <span>Decrypt Access coordinates</span>
            )}
          </button>
        </form>

        {/* Dynamic Helpful Hints overlay */}
        <p className="text-[10px] font-mono text-white/20 mt-8 text-center uppercase tracking-widest leading-normal">
          Hint: User logs - username 'love' with password 'love'<br />
          Admin logs - username 'admin' with password 'forever'
        </p>
      </motion.div>
    </div>
  );
};
