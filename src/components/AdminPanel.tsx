import {
    Calendar,
    Eye,
    Heart,
    Image as ImageIcon,
    Layers,
    Lock,
    Mail,
    Music,
    Plus,
    RotateCcw,
    Settings,
    Trash2,
    Upload,
    Users
} from "lucide-react";
import { motion } from "motion/react";
import React, { useState } from "react";
import { apiUrl } from "../lib/api";
import { FullDatabase, GalleryImage, LoveLetter, MusicTrack, ShayariPopup, TimelineMemory, UserRecord } from "../types";

export function parseGoogleDriveUrl(url: string): string {
  if (!url) return "";
  const trimmedUrl = url.trim();

  // Format 1: https://drive.google.com/file/d/[ID]/view...
  const fileDRegex = /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/;
  const matchD = trimmedUrl.match(fileDRegex);
  if (matchD && matchD[1]) {
    return `https://drive.google.com/uc?export=download&id=${matchD[1]}`;
  }

  // Format 2: https://drive.google.com/open?id=[ID]
  const openIdRegex = /drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/;
  const matchOpen = trimmedUrl.match(openIdRegex);
  if (matchOpen && matchOpen[1]) {
    return `https://drive.google.com/uc?export=download&id=${matchOpen[1]}`;
  }

  // Format 3: docs.google.com/file/d/[ID]/edit
  const docsDRegex = /docs\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/;
  const matchDocs = trimmedUrl.match(docsDRegex);
  if (matchDocs && matchDocs[1]) {
    return `https://drive.google.com/uc?export=download&id=${matchDocs[1]}`;
  }

  return trimmedUrl;
}

interface AdminPanelProps {
  db: FullDatabase;
  onUpdateSection: (section: keyof FullDatabase, payload: any) => Promise<boolean>;
  onReset: () => Promise<boolean>;
  onLogout?: () => void;
  isPreAuthenticated?: boolean;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ db, onUpdateSection, onReset, onLogout, isPreAuthenticated = false }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(isPreAuthenticated);
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [activeTab, setActiveTab] = useState<
    "locks" | "gallery" | "letters" | "popups" | "puzzle" | "music" | "timeline" | "general" | "users"
  >("locks");

  // Authentication logic (Simple romantic credential passcode: "forever")
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "forever") {
      setIsAuthenticated(true);
      setErrorMsg("");
    } else {
      setErrorMsg("Unauthorized: Coordinates mismatch. Try entering the right key.");
    }
  };

  // Base64 generic file uploader to trigger standard API uploader
  const handleFileUpload = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        try {
          const base64Data = (reader.result as string).split(",")[1];
          const res = await fetch(apiUrl("/api/upload"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: file.name,
              type: file.type,
              data: base64Data,
            }),
          });
          const result = await res.json();
          if (result.success) {
            resolve(result.url);
          } else {
            reject(new Error(result.error || "Upload failed"));
          }
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // Drag and drop event traps
  const [isDragOver, setIsDragOver] = useState(false);
  const triggerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  const triggerDragLeave = () => {
    setIsDragOver(false);
  };

  // ================= GENERAL SETTINGS FORM =================
  const [generalSettings, setGeneralSettings] = useState(db.settings);
  const saveGeneralSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateSection("settings", generalSettings);
  };

  // ================= LOCKS MANAGER FORM =================
  const [dobSettings, setDobSettings] = useState(db.dobLock);
  const saveDobSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateSection("dobLock", dobSettings);
  };

  // ================= PUZZLE MANAGER FORM =================
  const [puzzleSettings, setPuzzleSettings] = useState(db.puzzle);
  const savePuzzleSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedSettings = {
      ...puzzleSettings,
      imageUrl: parseGoogleDriveUrl(puzzleSettings.imageUrl)
    };
    setPuzzleSettings(updatedSettings);
    await onUpdateSection("puzzle", updatedSettings);
  };

  const handlePuzzleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await handleFileUpload(file);
      setPuzzleSettings((prev) => ({ ...prev, imageUrl: url }));
    } catch (err: any) {
      alert("Failed to upload puzzle image: " + err.message);
    }
  };

  // ================= GALLERY MANAGER =================
  const [galleryList, setGalleryList] = useState<GalleryImage[]>(db.gallery);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [newGalleryCaption, setNewGalleryCaption] = useState("");

  const handleAddGalleryImage = async () => {
    if (!newGalleryUrl) return;
    const directUrl = parseGoogleDriveUrl(newGalleryUrl);
    const newItem: GalleryImage = {
      id: "g_" + Date.now(),
      url: directUrl,
      caption: newGalleryCaption,
      orderIndex: galleryList.length + 1,
      createdAt: new Date().toISOString(),
    };
    const updated = [...galleryList, newItem];
    setGalleryList(updated);
    await onUpdateSection("gallery", updated);
    setNewGalleryUrl("");
    setNewGalleryCaption("");
  };

  const handleDeleteGalleryItem = async (id: string) => {
    const updated = galleryList.filter((item) => item.id !== id);
    setGalleryList(updated);
    await onUpdateSection("gallery", updated);
  };

  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await handleFileUpload(file);
      setNewGalleryUrl(url);
    } catch (err: any) {
      alert("Failed to upload gallery image: " + err.message);
    }
  };

  // ================= LOVE LETTERS MANAGER =================
  const [lettersList, setLettersList] = useState<LoveLetter[]>(db.letters);
  const [newLetterTitle, setNewLetterTitle] = useState("");
  const [newLetterContent, setNewLetterContent] = useState("");
  const [newLetterReveal, setNewLetterReveal] = useState<'fade' | 'typing' | 'slide-up'>("typing");

  const handleAddLetter = async () => {
    if (!newLetterTitle || !newLetterContent) return;
    const newItem: LoveLetter = {
      id: "l_" + Date.now(),
      title: newLetterTitle,
      content: newLetterContent,
      revealAnimation: newLetterReveal,
      orderIndex: lettersList.length + 1,
    };
    const updated = [...lettersList, newItem];
    setLettersList(updated);
    await onUpdateSection("letters", updated);
    setNewLetterTitle("");
    setNewLetterContent("");
  };

  const handleDeleteLetter = async (id: string) => {
    const updated = lettersList.filter((item) => item.id !== id);
    setLettersList(updated);
    await onUpdateSection("letters", updated);
  };

  // ================= SHAYARI POPUPS MANAGER =================
  const [popupsList, setPopupsList] = useState<ShayariPopup[]>(db.popups);
  const [newPopupTitle, setNewPopupTitle] = useState("");
  const [newPopupMsg, setNewPopupMsg] = useState("");
  const [newPopupShayari, setNewPopupShayari] = useState("");
  const [newPopupAnim, setNewPopupAnim] = useState<'pop-up' | 'slide-in' | 'heart-drift'>("pop-up");
  const [newPopupPriority, setNewPopupPriority] = useState<'low' | 'medium' | 'high'>("medium");

  const handleAddPopup = async () => {
    if (!newPopupTitle || !newPopupMsg) return;
    const newItem: ShayariPopup = {
      id: "p_" + Date.now(),
      title: newPopupTitle,
      message: newPopupMsg,
      shayari: newPopupShayari,
      animationType: newPopupAnim,
      priority: newPopupPriority,
      isEnabled: true,
    };
    const updated = [...popupsList, newItem];
    setPopupsList(updated);
    await onUpdateSection("popups", updated);
    setNewPopupTitle("");
    setNewPopupMsg("");
    setNewPopupShayari("");
  };

  const togglePopupEnable = async (id: string) => {
    const updated = popupsList.map((p) => (p.id === id ? { ...p, isEnabled: !p.isEnabled } : p));
    setPopupsList(updated);
    await onUpdateSection("popups", updated);
  };

  const handleDeletePopup = async (id: string) => {
    const updated = popupsList.filter((p) => p.id !== id);
    setPopupsList(updated);
    await onUpdateSection("popups", updated);
  };

  // ================= MUSIC MANAGER =================
  const [musicList, setMusicList] = useState<MusicTrack[]>(db.music);
  const [newTrackTitle, setNewTrackTitle] = useState("");
  const [newTrackArtist, setNewTrackArtist] = useState("");
  const [newTrackDesc, setNewTrackDesc] = useState("");
  const [newTrackFileUrl, setNewTrackFileUrl] = useState("");
  const [newTrackCoverUrl, setNewTrackCoverUrl] = useState("");
  const [newTrackVol, setNewTrackVol] = useState(60);
  const [newTrackSection, setNewTrackSection] = useState<'global' | 'galaxy' | 'garden' | 'puzzle' | 'letters' | 'finale'>("global");

  const handleAddTrack = async () => {
    if (!newTrackTitle || !newTrackFileUrl) return;
    const directFileUrl = parseGoogleDriveUrl(newTrackFileUrl);
    const directCoverUrl = parseGoogleDriveUrl(newTrackCoverUrl);
    const newItem: MusicTrack = {
      id: "m_" + Date.now(),
      title: newTrackTitle,
      artist: newTrackArtist || "Sensory Sound",
      description: newTrackDesc,
      fileUrl: directFileUrl,
      coverUrl: directCoverUrl || "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=300",
      isActive: true,
      autoplay: false,
      loop: true,
      volume: newTrackVol,
      assignedSection: newTrackSection,
      createdAt: new Date().toISOString(),
    };
    const updated = [...musicList, newItem];
    setMusicList(updated);
    await onUpdateSection("music", updated);
    setNewTrackTitle("");
    setNewTrackArtist("");
    setNewTrackDesc("");
    setNewTrackFileUrl("");
    setNewTrackCoverUrl("");
  };

  const handleDeleteTrack = async (id: string) => {
    const updated = musicList.filter((m) => m.id !== id);
    setMusicList(updated);
    await onUpdateSection("music", updated);
  };

  const handleTrackFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await handleFileUpload(file);
      setNewTrackFileUrl(url);
    } catch (err: any) {
      alert("Track upload failed: " + err.message);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await handleFileUpload(file);
      setNewTrackCoverUrl(url);
    } catch (err: any) {
      alert("Cover image upload failed: " + err.message);
    }
  };

  // ================= TIMELINE MANAGER =================
  const [timelineList, setTimelineList] = useState<TimelineMemory[]>(db.timeline);
  const [newTimeDate, setNewTimeDate] = useState("");
  const [newTimeTitle, setNewTimeTitle] = useState("");
  const [newTimeDesc, setNewTimeDesc] = useState("");
  const [newTimePhotoUrl, setNewTimePhotoUrl] = useState("");
  const [newTimeStyle, setNewTimeStyle] = useState<'fade' | 'slide' | 'scale' | 'glow'>("fade");

  const handleAddTimelineMemory = async () => {
    if (!newTimeDate || !newTimeTitle || !newTimeDesc) return;
    const directPhotoUrl = parseGoogleDriveUrl(newTimePhotoUrl);
    const newItem: TimelineMemory = {
      id: "t_" + Date.now(),
      date: newTimeDate,
      title: newTimeTitle,
      description: newTimeDesc,
      photoUrl: directPhotoUrl || "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?q=80&w=800",
      animationStyle: newTimeStyle,
    };
    const updated = [...timelineList, newItem];
    setTimelineList(updated);
    await onUpdateSection("timeline", updated);
    setNewTimeDate("");
    setNewTimeTitle("");
    setNewTimeDesc("");
    setNewTimePhotoUrl("");
  };

  const handleDeleteTimelineMemory = async (id: string) => {
    const updated = timelineList.filter((item) => item.id !== id);
    setTimelineList(updated);
    await onUpdateSection("timeline", updated);
  };

  const handleTimelineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await handleFileUpload(file);
      setNewTimePhotoUrl(url);
    } catch (err: any) {
      alert("Failed uploading timeline memory photo: " + err.message);
    }
  };

  // Admin lock reset bypass helper
  const handleResetBypass = async () => {
    if (confirm("Reset current database backend coordinates back to default romantic levels on disk?")) {
      await onReset();
      window.location.reload();
    }
  };

  // ================= ACCOUNTS / USERS MANAGER =================
  const [usersList, setUsersList] = useState<UserRecord[]>(db.users || []);
  const [newUsername, setNewUsername] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newDisplayName, setNewDisplayName] = useState("");
  const [newCustomMessage, setNewCustomMessage] = useState("");
  const [newUserEnabled, setNewUserEnabled] = useState(true);

  const handleAddUser = async () => {
    if (!newUsername || !newUserPassword || !newDisplayName) {
      alert("Please enter a username, password, and display name.");
      return;
    }
    // Prevent duplicate username
    if (usersList.some((u) => u.username.toLowerCase() === newUsername.toLowerCase())) {
      alert("This username already exists.");
      return;
    }
    const newUser: UserRecord = {
      id: "u_" + Date.now(),
      username: newUsername.trim(),
      password: newUserPassword,
      displayName: newDisplayName.trim(),
      customMessage: newCustomMessage.trim() || undefined,
      isEnabled: newUserEnabled,
      createdAt: new Date().toISOString()
    };
    const updated = [...usersList, newUser];
    setUsersList(updated);
    await onUpdateSection("users", updated);
    setNewUsername("");
    setNewUserPassword("");
    setNewDisplayName("");
    setNewCustomMessage("");
  };

  const handleDeleteUser = async (id: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      const updated = usersList.filter((u) => u.id !== id);
      setUsersList(updated);
      await onUpdateSection("users", updated);
    }
  };

  const toggleUserEnable = async (id: string) => {
    const updated = usersList.map((u) => (u.id === id ? { ...u, isEnabled: !u.isEnabled } : u));
    setUsersList(updated);
    await onUpdateSection("users", updated);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#07030f] px-4 font-sans py-16" id="admin-login-wrapper">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md p-8 rounded-3xl border border-white/5 bg-[#12071f]/60 backdrop-blur-xl box-glow-pink flex flex-col items-center"
        >
          <div className="w-14 h-14 bg-[#ff4d8d]/10 border border-[#ff4d8d]/20 rounded-full flex items-center justify-center text-[#ff4d8d] mb-6 shadow-[0_0_15px_rgba(255,77,141,0.2)] animate-pulse">
            <Lock className="w-6 h-6" />
          </div>

          <h2 className="text-2xl font-display font-medium text-white mb-2 text-center text-glow-pink">
            Foreververse Sanctuary
          </h2>
          <p className="text-xs font-mono text-center text-[#ff79b0]/80 tracking-widest uppercase mb-6">
            Admin Portal Access
          </p>

          <form onSubmit={handleLogin} className="w-full flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono text-white/50 tracking-wider">Sanctuary Lock Passcode</label>
              <input
                id="admin-path-key-input"
                type="password"
                required
                placeholder="Enter password (hint: 'forever')"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/25 text-center focus:outline-none focus:ring-1 focus:ring-[#ff4d8d] focus:border-[#ff4d8d] tracking-widest"
              />
            </div>

            {errorMsg && (
              <span className="text-[11px] font-mono text-red-400 text-center">{errorMsg}</span>
            )}

            <button
              id="admin-security-btn"
              type="submit"
              className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-[#ff4d8d] to-[#ff79b0] text-white font-semibold flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(255,77,141,0.25)] select-none hover:opacity-95 active:scale-95 transition-all cursor-pointer"
            >
              <span>Unlock Command Panel</span>
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07030f] text-white flex flex-col font-sans" id="admin-panel-dashboard">
      {/* Dynamic Navigation Head */}
      <div className="w-full bg-[#12071f]/80 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <Settings className="w-5 h-5 text-[#ff4d8d] animate-spin-slow" />
          <div>
            <h1 className="text-md font-display font-medium text-white tracking-tight">
              {generalSettings.currentUniverseName} Backstage
            </h1>
            <p className="text-[10px] font-mono text-[#ff79b0] uppercase tracking-widest leading-none">
              Super Admin Control Desk
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="admin-reset-system-btn"
            onClick={handleResetBypass}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-xs font-mono text-white flex items-center gap-1.5 cursor-pointer hover:text-[#ff4d8d] transition-colors"
            title="Wipe administrative configurations back to defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Database</span>
          </button>
          <a
            href="/"
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-semibold text-xs tracking-wide flex items-center gap-1 transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Live Experience</span>
          </a>
          {onLogout && (
            <button
              id="admin-signout-btn"
              onClick={onLogout}
              className="px-4 py-2 rounded-xl bg-[#ff4d8d] hover:opacity-90 font-semibold text-xs tracking-wide flex items-center gap-1 shadow-lg shadow-pink-500/10 cursor-pointer transition-colors"
            >
              Sign Out
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 lg:p-8 gap-6">
        {/* Navigation Sidebar Drawer */}
        <div className="w-full lg:w-48 lg:flex-shrink-0 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 border-b lg:border-b-0 lg:border-r border-white/5">
          {[
            { id: "locks", label: "Lock settings", icon: Lock },
            { id: "gallery", label: "Gallery collage", icon: ImageIcon },
            { id: "letters", label: "Love Letters", icon: Mail },
            { id: "popups", label: "Shayari popups", icon: Heart },
            { id: "puzzle", label: "Memory Puzzle", icon: Layers },
            { id: "music", label: "Music Tracks", icon: Music },
            { id: "timeline", label: "Memories loop", icon: Calendar },
            { id: "users", label: "User Accounts", icon: Users },
            { id: "general", label: "Settings", icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                id={`admin-tab-nav-${tab.id}`}
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wide cursor-pointer transition-all whitespace-nowrap lg:w-full select-none ${
                  activeTab === tab.id
                    ? "bg-[#ff4d8d]/10 text-[#ff4d8d] font-bold"
                    : "text-white/55 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Display Panels stage */}
        <div className="flex-1 min-w-0 bg-[#12071f]/20 border border-white/5 rounded-3xl p-5 md:p-6 lg:p-8 box-glow-pink relative">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#ff4d8d]/20 to-transparent pointer-events-none" />

          {/* tab configuration branches */}
          {activeTab === "general" && (
            <div className="flex flex-col gap-6" id="panel-general-settings">
              <h3 className="text-xl font-display font-medium text-white mb-2 text-glow-pink">
                General Universe Configurations
              </h3>
              <form onSubmit={saveGeneralSettings} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono text-white/50 tracking-wider">Universe Title Name</label>
                    <input
                      id="gen-settings-name"
                      type="text"
                      value={generalSettings.currentUniverseName}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, currentUniverseName: e.target.value })}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 font-sans justify-start text-sm outline-none text-white focus:border-[#ff4d8d]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono text-white/50 tracking-wider">Surprise Mode (Gold Glow Rain)</label>
                    <select
                      id="gen-settings-surprise-mode"
                      value={generalSettings.surpriseModeEnabled ? "yes" : "no"}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, surpriseModeEnabled: e.target.value === "yes" })}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-[#12071f] font-sans text-sm text-white outline-none"
                    >
                      <option value="no">Disabled</option>
                      <option value="yes">Enabled (Golden stars & heart storm)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-mono text-white/50 tracking-wider">Final surprise message (Finale Milestone)</label>
                  <textarea
                    id="gen-settings-message"
                    rows={6}
                    value={generalSettings.finalMessage}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, finalMessage: e.target.value })}
                    className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 font-sans text-sm text-white outline-none focus:border-[#ff4d8d] leading-relaxed"
                  />
                </div>

                <button
                  id="save-general-settings-btn"
                  type="submit"
                  className="px-5 py-2.5 bg-[#ff4d8d] hover:bg-opacity-90 font-mono text-xs uppercase tracking-wider rounded-xl text-white ml-auto"
                >
                  Save settings
                </button>
              </form>
            </div>
          )}

          {activeTab === "locks" && (
            <div className="flex flex-col gap-6" id="panel-locks-settings">
              <h3 className="text-xl font-display font-medium text-white mb-2 text-glow-pink">
                DOB Lock Screen Manager
              </h3>
              <form onSubmit={saveDobSettings} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono text-white/50 tracking-wider">Correct birthdate (DOB)</label>
                    <input
                      id="lock-settings-dob"
                      type="date"
                      value={dobSettings.dob}
                      onChange={(e) => setDobSettings({ ...dobSettings, dob: e.target.value })}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 font-sans text-sm text-white outline-none focus:border-[#ff4d8d]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono text-white/50 tracking-wider">Bypass Code (Passcode)</label>
                    <input
                      id="lock-settings-passcode"
                      type="text"
                      value={dobSettings.customPasscode}
                      onChange={(e) => setDobSettings({ ...dobSettings, customPasscode: e.target.value })}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 font-sans text-sm text-white outline-none focus:border-[#ff4d8d]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono text-white/50 tracking-wider">Max attempts allowed</label>
                    <input
                      id="lock-settings-attempts"
                      type="number"
                      value={dobSettings.attemptsAllowed}
                      onChange={(e) => setDobSettings({ ...dobSettings, attemptsAllowed: parseInt(e.target.value) || 1 })}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 font-sans text-sm text-white outline-none focus:border-[#ff4d8d]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono text-white/50 tracking-wider">Verification status toggle</label>
                    <select
                      id="lock-settings-enabled"
                      value={dobSettings.isEnabled ? "yes" : "no"}
                      onChange={(e) => setDobSettings({ ...dobSettings, isEnabled: e.target.value === "yes" })}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-[#12071f] font-sans text-sm text-white outline-none"
                    >
                      <option value="yes">Enabled (Validate password/birth date)</option>
                      <option value="no">Disabled (Bypass entirely)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono text-white/50 tracking-wider">Success verification banner message</label>
                    <input
                      id="lock-settings-success-msg"
                      type="text"
                      value={dobSettings.successMessage}
                      onChange={(e) => setDobSettings({ ...dobSettings, successMessage: e.target.value })}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 font-sans text-sm text-white outline-none focus:border-[#ff4d8d]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono text-white/50 tracking-wider">Failed verification banner message</label>
                    <input
                      id="lock-settings-failure-msg"
                      type="text"
                      value={dobSettings.failureMessage}
                      onChange={(e) => setDobSettings({ ...dobSettings, failureMessage: e.target.value })}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 font-sans text-sm text-white outline-none focus:border-[#ff4d8d]"
                    />
                  </div>
                </div>

                <button
                  id="save-dob-settings-btn"
                  type="submit"
                  className="px-5 py-2.5 bg-[#ff4d8d] hover:bg-opacity-90 font-mono text-xs uppercase tracking-wider rounded-xl text-white ml-auto"
                >
                  Save locked configurations
                </button>
              </form>
            </div>
          )}

          {activeTab === "puzzle" && (
            <div className="flex flex-col gap-6" id="panel-puzzle-settings">
              <h3 className="text-xl font-display font-medium text-[#ffd1e6] mb-2 text-glow-pink">
                Memory Puzzle Creator
              </h3>
              <form onSubmit={savePuzzleSettings} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-mono text-white/50 tracking-wider">Puzzle source image URL</label>
                  <div className="flex gap-2">
                    <input
                      id="puzzle-settings-img"
                      type="text"
                      placeholder="Insert Unsplash memory URL or Google Drive link..."
                      value={puzzleSettings.imageUrl}
                      onChange={(e) => setPuzzleSettings({ ...puzzleSettings, imageUrl: e.target.value })}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-sm outline-none focus:border-[#ff4d8d]"
                    />
                    <label className="px-4 py-2.5 bg-white/5 border border-white/5 hover:bg-white/10 rounded-xl cursor-pointer flex items-center justify-center gap-1.5 text-xs text-[#ff79b0] transition-colors">
                      <Upload className="w-4 h-4" />
                      <span>Upload JPG</span>
                      <input
                        id="puzzle-image-file-input"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePuzzleImageUpload}
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono text-white/50 tracking-wider">Grid sizing difficulty</label>
                    <select
                      id="puzzle-settings-grid"
                      value={puzzleSettings.gridSize}
                      onChange={(e) => setPuzzleSettings({ ...puzzleSettings, gridSize: parseInt(e.target.value) as any })}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-[#12071f] font-sans text-sm text-white outline-none"
                    >
                      <option value="3">3 x 3 (9 tiles - Recommended)</option>
                      <option value="4">4 x 4 (16 tiles - Medium)</option>
                      <option value="5">5 x 5 (25 tiles - Challenging)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono text-white/50 tracking-wider font-medium">Difficulty assistance helper</label>
                    <select
                      id="puzzle-settings-difficulty"
                      value={puzzleSettings.difficulty}
                      onChange={(e) => setPuzzleSettings({ ...puzzleSettings, difficulty: e.target.value as any })}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-[#12071f] font-sans text-sm text-white outline-none"
                    >
                      <option value="easy">Easy (Tiles display index hints)</option>
                      <option value="medium">Medium (Standard tile swaps)</option>
                      <option value="hard">Hard (No indicators)</option>
                    </select>
                  </div>
                </div>

                <button
                  id="save-puzzle-settings-btn"
                  type="submit"
                  className="px-5 py-2.5 bg-[#ff4d8d] hover:bg-opacity-90 font-mono text-xs uppercase tracking-wider rounded-xl text-white ml-auto"
                >
                  Save puzzle
                </button>
              </form>
            </div>
          )}

          {activeTab === "gallery" && (
            <div className="flex flex-col gap-6" id="panel-gallery-settings">
              <h3 className="text-xl font-display font-medium text-white mb-2 text-glow-pink">
                Aesthetic Gallery Collage Manager
              </h3>

              {/* Add New Image Form */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col gap-4">
                <h4 className="text-xs font-mono uppercase tracking-wider text-[#ff79b0] mb-1">
                  Add New Image Window
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Image source URL</label>
                    <div className="flex gap-2">
                      <input
                        id="new-gallery-url"
                        type="text"
                        placeholder="Image URL link or Google Drive link..."
                        value={newGalleryUrl}
                        onChange={(e) => setNewGalleryUrl(e.target.value)}
                        className="flex-1 px-4 py-2 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                      />
                      <label className="px-3 py-2 bg-white/5 border border-white/5 hover:bg-white/10 rounded-xl cursor-pointer flex items-center justify-center gap-1.5 text-xs text-[#ff79b0] transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload File</span>
                        <input
                          id="gallery-file-upload"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleGalleryImageUpload}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Aesthetic Caption</label>
                    <input
                      id="new-gallery-caption"
                      type="text"
                      placeholder="Enter a sweet caption..."
                      value={newGalleryCaption}
                      onChange={(e) => setNewGalleryCaption(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                    />
                  </div>
                </div>

                <button
                  id="add-gallery-item-btn"
                  onClick={handleAddGalleryImage}
                  className="px-4 py-2 bg-[#ff4d8d] hover:bg-opacity-95 font-semibold text-xs tracking-wide rounded-xl text-white ml-auto flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Insert to Sanctuary</span>
                </button>
              </div>

              {/* Items List */}
              <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto">
                <h4 className="text-[11px] font-mono uppercase tracking-widest text-white/50 mb-1">
                  Active Gallery Windows ({galleryList.length})
                </h4>
                {galleryList.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex gap-4 p-3 bg-[#12071f]/30 rounded-xl border border-white/5 items-center justify-between"
                  >
                    <img
                      src={item.url}
                      alt="Preview"
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded object-cover border border-white/5 bg-white/5"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-mono text-[#ff79b0]">Image #{index + 1}</span>
                      <p className="text-xs text-white/70 truncate leading-relaxed">{item.caption || "No caption added."}</p>
                    </div>
                    <button
                      id={`delete-gallery-${item.id}`}
                      onClick={() => handleDeleteGalleryItem(item.id)}
                      className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "letters" && (
            <div className="flex flex-col gap-6" id="panel-letters-settings">
              <h3 className="text-xl font-display font-medium text-white mb-2 text-glow-pink">
                Love Epistles Manager
              </h3>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col gap-4">
                <h4 className="text-xs font-mono uppercase tracking-wider text-[#ff79b0] mb-1">
                  Compose Love Letter
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Letter title heading</label>
                    <input
                      id="new-letter-title-input"
                      type="text"
                      placeholder="My Dearest Soulmate..."
                      value={newLetterTitle}
                      onChange={(e) => setNewLetterTitle(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Ink reveal animation</label>
                    <select
                      id="new-letter-anim-select"
                      value={newLetterReveal}
                      onChange={(e) => setNewLetterReveal(e.target.value as any)}
                      className="px-4 py-2 bg-[#12071f] rounded-xl border border-white/5 text-xs outline-none"
                    >
                      <option value="typing">Authentic Typewriter Reveal</option>
                      <option value="fade">Gentle Starry Fade In</option>
                      <option value="slide-up">Luxury Slide Up</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-white/40 uppercase">Soul Letter Body text</label>
                  <textarea
                    id="new-letter-content-textarea"
                    rows={6}
                    placeholder="Write your beautiful poem, promises, and sweet whispers here..."
                    value={newLetterContent}
                    onChange={(e) => setNewLetterContent(e.target.value)}
                    className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d] leading-relaxed"
                  />
                </div>

                <button
                  id="add-letter-btn"
                  onClick={handleAddLetter}
                  className="px-4 py-2 bg-[#ff4d8d] hover:bg-opacity-95 font-semibold text-xs tracking-wide rounded-xl text-white ml-auto flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Publish Letter</span>
                </button>
              </div>

              {/* Items List */}
              <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto">
                <h4 className="text-[11px] font-mono uppercase tracking-widest text-white/50">
                  Published Letters ({lettersList.length})
                </h4>
                {lettersList.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex p-3 bg-[#12071f]/30 rounded-xl border border-white/5 items-center justify-between"
                  >
                    <div className="flex-1 min-w-0 pr-4">
                      <span className="text-[9px] font-mono text-[#ff79b0] uppercase tracking-wide">
                        Epistle {index + 1} • {item.revealAnimation}
                      </span>
                      <h5 className="text-sm font-semibold truncate mt-0.5 text-white/90">{item.title}</h5>
                    </div>
                    <button
                      id={`delete-letter-${item.id}`}
                      onClick={() => handleDeleteLetter(item.id)}
                      className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "popups" && (
            <div className="flex flex-col gap-6" id="panel-popups-settings">
              <h3 className="text-xl font-display font-medium text-white mb-2 text-glow-pink">
                Shayari Dialogue popup Manager
              </h3>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col gap-4">
                <h4 className="text-xs font-mono uppercase tracking-wider text-[#ff79b0] mb-1">
                  Create Interactive Shayari Popup
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Headline Title</label>
                    <input
                      id="new-popup-title-input"
                      type="text"
                      placeholder="My Sweet Poetry..."
                      value={newPopupTitle}
                      onChange={(e) => setNewPopupTitle(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Message details</label>
                    <input
                      id="new-popup-msg-input"
                      type="text"
                      placeholder="You alignment with my stars is beautiful..."
                      value={newPopupMsg}
                      onChange={(e) => setNewPopupMsg(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Animation Motion preset</label>
                    <select
                      id="new-popup-anim-select"
                      value={newPopupAnim}
                      onChange={(e) => setNewPopupAnim(e.target.value as any)}
                      className="px-4 py-2 bg-[#12071f] rounded-xl border border-white/5 text-xs outline-none"
                    >
                      <option value="pop-up">Cute Card Scale Popup</option>
                      <option value="slide-in">Starry Slide From Left</option>
                      <option value="heart-drift">Ascending Heart drift</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Priority occurrence weight</label>
                    <select
                      id="new-popup-priority-select"
                      value={newPopupPriority}
                      onChange={(e) => setNewPopupPriority(e.target.value as any)}
                      className="px-4 py-2 bg-[#12071f] rounded-xl border border-white/5 text-xs outline-none"
                    >
                      <option value="low">Low frequency scale</option>
                      <option value="medium">Medium occurrence</option>
                      <option value="high">High priority (Appear quickly)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-white/40 uppercase">Shayari (Optional Multi-line text)</label>
                  <textarea
                    id="new-popup-shayari-textarea"
                    rows={3}
                    placeholder="Tera jikr hai har baat me humari...\nHar khwaab hai tumhari pahocho me..."
                    value={newPopupShayari}
                    onChange={(e) => setNewPopupShayari(e.target.value)}
                    className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d] leading-relaxed"
                  />
                </div>

                <button
                  id="add-popup-btn"
                  onClick={handleAddPopup}
                  className="px-4 py-2 bg-[#ff4d8d] hover:bg-opacity-95 font-semibold text-xs tracking-wide rounded-xl text-white ml-auto flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Insert Popup</span>
                </button>
              </div>

              {/* Items List */}
              <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto">
                <h4 className="text-[11px] font-mono uppercase tracking-widest text-white/50">
                  Active Shayari Popups ({popupsList.length})
                </h4>
                {popupsList.map((item) => (
                  <div
                    key={item.id}
                    className="flex p-3 bg-[#12071f]/30 rounded-xl border border-white/5 items-center justify-between gap-4"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h5 className="text-xs font-semibold truncate text-white/95">{item.title}</h5>
                        <span className="text-[8px] font-mono bg-white/5 px-2.5 py-0.5 rounded uppercase font-bold tracking-wider text-pink-300">
                          {item.priority}
                        </span>
                      </div>
                      <p className="text-[11px] text-white/60 truncate mt-0.5">{item.message}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        id={`toggle-popup-${item.id}`}
                        onClick={() => togglePopupEnable(item.id)}
                        className={`px-3 py-1 rounded-full text-[10px] font-semibold border ${
                          item.isEnabled
                            ? "bg-[#ff4d8d]/10 border-[#ff4d8d] text-[#ff4d8d]"
                            : "bg-white/5 border-white/5 text-white/40"
                        }`}
                      >
                        {item.isEnabled ? "Active" : "Disabled"}
                      </button>
                      <button
                        id={`delete-popup-${item.id}`}
                        onClick={() => handleDeletePopup(item.id)}
                        className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "music" && (
            <div className="flex flex-col gap-6" id="panel-music-settings">
              <h3 className="text-xl font-display font-medium text-white mb-2 text-glow-pink">
                Sensory Music & Soundtrack Manager
              </h3>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col gap-4">
                <h4 className="text-xs font-mono uppercase tracking-wider text-[#ff79b0]">
                  Upload & Register Music Track
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Track Title Name</label>
                    <input
                      id="new-track-title-input"
                      type="text"
                      placeholder="My Sweet Symphony..."
                      value={newTrackTitle}
                      onChange={(e) => setNewTrackTitle(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Artist name</label>
                    <input
                      id="new-track-artist-input"
                      type="text"
                      placeholder="Classic Piano Ambient..."
                      value={newTrackArtist}
                      onChange={(e) => setNewTrackArtist(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Music track file (MP3 / WAV)</label>
                    <div className="flex gap-2">
                      <input
                        id="new-track-file-url"
                        type="text"
                        placeholder="Insert MP3 URL or Google Drive file sharing link..."
                        value={newTrackFileUrl}
                        onChange={(e) => setNewTrackFileUrl(e.target.value)}
                        className="flex-1 px-4 py-2 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                      />
                      <label className="px-3 py-2 bg-white/5 border border-white/5 hover:bg-white/10 rounded-xl cursor-pointer flex items-center justify-center gap-1.5 text-xs text-[#ff79b0] transition-colors">
                        <Upload className="w-3.5 h-3.5 animate-pulse" />
                        <span>Upload Audio</span>
                        <input
                          id="new-audio-file-selector"
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={handleTrackFileUpload}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Section assignment</label>
                    <select
                      id="new-track-section-select"
                      value={newTrackSection}
                      onChange={(e) => setNewTrackSection(e.target.value as any)}
                      className="px-4 py-2 bg-[#12071f] rounded-xl border border-white/5 text-xs outline-none text-white font-sans"
                    >
                      <option value="global">Global (General background theme)</option>
                      <option value="galaxy">Heart Galaxy (Section 1)</option>
                      <option value="garden">Romantic Garden (Section 2)</option>
                      <option value="puzzle">Image Puzzle (Section 5)</option>
                      <option value="letters">Love Letter unfolded (Section 7)</option>
                      <option value="finale">Final Climax Surprises</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Cover Artwork image URL</label>
                    <div className="flex gap-2">
                      <input
                        id="new-track-cover-url"
                        type="text"
                        placeholder="Artwork image URL or Google Drive link..."
                        value={newTrackCoverUrl}
                        onChange={(e) => setNewTrackCoverUrl(e.target.value)}
                        className="flex-1 px-4 py-2 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                      />
                      <label className="px-3 py-2 bg-white/5 border border-white/5 hover:bg-white/10 rounded-xl cursor-pointer flex items-center justify-center gap-1.5 text-xs text-[#ff79b0] transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Cover file</span>
                        <input
                          id="new-cover-file-selector"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleCoverUpload}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Target Default Track Volume: {newTrackVol}%</label>
                    <input
                      id="new-track-volume-slider"
                      type="range"
                      min="0"
                      max="100"
                      value={newTrackVol}
                      onChange={(e) => setNewTrackVol(parseInt(e.target.value))}
                      className="w-full accent-[#ff4d8d] h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer mt-2"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-white/40 uppercase">Short description</label>
                  <input
                    id="new-track-desc-input"
                    type="text"
                    placeholder="Enter track background notes..."
                    value={newTrackDesc}
                    onChange={(e) => setNewTrackDesc(e.target.value)}
                    className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                  />
                </div>

                <button
                  id="add-track-btn"
                  onClick={handleAddTrack}
                  className="px-4 py-2 bg-[#ff4d8d] hover:bg-opacity-95 font-semibold text-xs tracking-wide rounded-xl text-white ml-auto flex items-center gap-1 cursor-pointer select-none"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Publish Soundtrack</span>
                </button>
              </div>

              {/* Items List */}
              <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto">
                <h4 className="text-[11px] font-mono uppercase tracking-widest text-white/50">
                  Published Tracks ({musicList.length})
                </h4>
                {musicList.map((item) => (
                  <div
                    key={item.id}
                    className="flex p-3 bg-[#12071f]/30 rounded-xl border border-white/5 items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.coverUrl}
                        alt="Preview"
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded object-cover border border-white/5"
                      />
                      <div className="min-w-0">
                        <span className="text-[8px] font-mono bg-white/5 px-2 py-0.5 rounded uppercase text-pink-300">
                          {item.assignedSection} section
                        </span>
                        <h5 className="text-xs font-semibold truncate mt-0.5 text-white/95">{item.title}</h5>
                        <p className="text-[10px] text-white/60 truncate leading-none">{item.artist}</p>
                      </div>
                    </div>
                    <button
                      id={`delete-track-${item.id}`}
                      onClick={() => handleDeleteTrack(item.id)}
                      className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "timeline" && (
            <div className="flex flex-col gap-6" id="panel-timeline-settings">
              <h3 className="text-xl font-display font-medium text-white mb-2 text-glow-pink">
                Interactive Memory Timeline Chronology
              </h3>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col gap-4">
                <h4 className="text-xs font-mono uppercase tracking-wider text-[#ff79b0] mb-1">
                  Add Memory milestone
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Milestone Date marker</label>
                    <input
                      id="new-timeline-date"
                      type="text"
                      placeholder="e.g., February 14, 2025"
                      value={newTimeDate}
                      onChange={(e) => setNewTimeDate(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Milestone Title heading</label>
                    <input
                      id="new-timeline-title"
                      type="text"
                      placeholder="e.g., Sweet Gaze alignment..."
                      value={newTimeTitle}
                      onChange={(e) => setNewTimeTitle(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Memory Photo image URL</label>
                    <div className="flex gap-2">
                      <input
                        id="new-timeline-photo"
                        type="text"
                        placeholder="Image URL link or Google Drive link..."
                        value={newTimePhotoUrl}
                        onChange={(e) => setNewTimePhotoUrl(e.target.value)}
                        className="flex-1 px-4 py-2 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                      />
                      <label className="px-3 py-2 bg-white/5 border border-white/5 hover:bg-white/10 rounded-xl cursor-pointer flex items-center justify-center gap-1.5 text-xs text-[#ff79b0] transition-colors">
                        <Upload className="w-3.5 h-3.5 animate-pulse" />
                        <span>Upload</span>
                        <input
                          id="timeline-photo-selector"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleTimelineImageUpload}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Chronicle Entry Animation style</label>
                    <select
                      id="new-timeline-style-select"
                      value={newTimeStyle}
                      onChange={(e) => setNewTimeStyle(e.target.value as any)}
                      className="px-4 py-2 bg-[#12071f] rounded-xl border border-white/5 text-xs outline-none text-white font-sans"
                    >
                      <option value="fade">Elegant Cinematic Fade In</option>
                      <option value="slide">Dramatic Slide in from Left</option>
                      <option value="scale">Volumetric Expand Scale</option>
                      <option value="glow">Ethereal Soft Glow Reveal</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-white/40 uppercase">Story chronicle description</label>
                  <textarea
                    id="new-timeline-desc-textarea"
                    rows={4}
                    placeholder="Describe how the universe felt at this coordinates date..."
                    value={newTimeDesc}
                    onChange={(e) => setNewTimeDesc(e.target.value)}
                    className="px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d] leading-relaxed"
                  />
                </div>

                <button
                  id="add-timeline-memory-btn"
                  onClick={handleAddTimelineMemory}
                  className="px-4 py-2 bg-[#ff4d8d] hover:bg-opacity-95 font-semibold text-xs tracking-wide rounded-xl text-white ml-auto flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Publish Milestone</span>
                </button>
              </div>

              {/* Items List */}
              <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto">
                <h4 className="text-[11px] font-mono uppercase tracking-widest text-white/50">
                  Chronicle Milestones ({timelineList.length})
                </h4>
                {timelineList.map((item) => (
                  <div
                    key={item.id}
                    className="flex p-3 bg-[#12071f]/30 rounded-xl border border-white/5 items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.photoUrl}
                        alt="Preview"
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded object-cover border border-white/5"
                      />
                      <div className="min-w-0">
                        <span className="text-[8px] font-mono bg-white/5 px-2 py-0.5 rounded uppercase text-pink-300">
                          {item.date} • {item.animationStyle}
                        </span>
                        <h5 className="text-xs font-semibold truncate mt-0.5 text-white/95">{item.title}</h5>
                      </div>
                    </div>
                    <button
                      id={`delete-timeline-${item.id}`}
                      onClick={() => handleDeleteTimelineMemory(item.id)}
                      className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "users" && (
            <div className="flex flex-col gap-6" id="panel-users-settings">
              <h3 className="text-xl font-display font-medium text-white mb-2 text-glow-pink">
                Access Accounts & Custom Portals
              </h3>
              <p className="text-xs text-white/60 leading-relaxed -mt-2">
                Create personalized access credentials for your loved ones. When they login, the welcome message and titles dynamically pair to them.
              </p>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col gap-4">
                <h4 className="text-xs font-mono uppercase tracking-wider text-[#ff79b0] mb-1">
                  Create New Access Coordinate
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Desired Username</label>
                    <input
                      id="new-user-username"
                      type="text"
                      placeholder="e.g., love, crush, honey"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      className="px-4 py-2 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Access Passcode</label>
                    <input
                      id="new-user-password"
                      type="text"
                      placeholder="e.g., secret-pass, 143"
                      value={newUserPassword}
                      onChange={(e) => setNewUserPassword(e.target.value)}
                      className="px-4 py-2 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Recipient Display Name</label>
                    <input
                      id="new-user-display"
                      type="text"
                      placeholder="e.g., My Dear Soulmate, Sweetheart"
                      value={newDisplayName}
                      onChange={(e) => setNewDisplayName(e.target.value)}
                      className="px-4 py-2 rounded-xl border border-white/5 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono text-white/40 uppercase">Account Status State</label>
                    <select
                      id="new-user-status"
                      value={newUserEnabled ? "yes" : "no"}
                      onChange={(e) => setNewUserEnabled(e.target.value === "yes")}
                      className="px-4 py-2 bg-[#12071f] rounded-xl border border-white/5 text-xs text-white outline-none"
                    >
                      <option value="yes">Status: Enabled & Active</option>
                      <option value="no">Status: Suspended / Locked</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-white/40 uppercase">Personalized Welcome quote (Optional)</label>
                  <textarea
                    id="new-user-custom-msg"
                    rows={2}
                    placeholder="e.g., Welcome to our cozy starlight bubble, darling! ❤️"
                    value={newCustomMessage}
                    onChange={(e) => setNewCustomMessage(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-[#ff4d8d]/10 bg-white/5 text-xs outline-none focus:border-[#ff4d8d]"
                  />
                </div>

                <button
                  id="add-user-account-btn"
                  onClick={handleAddUser}
                  className="px-4 py-2 bg-[#ff4d8d] hover:bg-opacity-95 font-semibold text-xs tracking-wide rounded-xl text-white ml-auto flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Register Access</span>
                </button>
              </div>

              {/* Users account list */}
              <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto">
                <h4 className="text-[11px] font-mono uppercase tracking-widest text-white/50">
                  Registered Access keys ({usersList.length})
                </h4>
                {usersList.length === 0 ? (
                  <div className="p-4 text-center rounded-xl border border-white/5 bg-white/5 text-xs text-white/30 font-mono">
                    No custom user accounts saved yet.
                  </div>
                ) : (
                  usersList.map((user) => (
                    <div
                      key={user.id}
                      className="flex p-3 bg-[#12071f]/30 rounded-xl border border-white/5 items-center justify-between gap-4"
                    >
                      <div className="flex-1 min-w-0-ext">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-white/95">{user.displayName}</span>
                          <span className="text-[9px] font-mono text-[#ff79b0] bg-[#ff4d8d]/10 px-1.5 py-0.2 rounded">
                            @{user.username}
                          </span>
                          {!user.isEnabled && (
                            <span className="text-[8px] font-mono text-red-400 bg-red-400/10 px-1 py-0.2 rounded uppercase">
                              Access Disabled
                            </span>
                          )}
                        </div>
                        {user.customMessage && (
                          <p className="text-[11px] text-white/50 italic mt-1 truncate">"{user.customMessage}"</p>
                        )}
                        <p className="text-[9px] font-mono text-white/30 mt-0.5">Password key: {user.password}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleUserEnable(user.id)}
                          className={`px-2 py-1 rounded text-[9px] font-mono uppercase cursor-pointer ${
                            user.isEnabled
                              ? "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                              : "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20"
                          }`}
                        >
                          {user.isEnabled ? "Suspend" : "Activate"}
                        </button>
                        <button
                          id={`delete-user-${user.username}`}
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
