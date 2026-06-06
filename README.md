# FOREVERVERSE (PREMIUM ROMANTIC EXPERIENCE)

Welcome to **Foreververse**, an ultra-premium, cinematic, and emotional full-stack romantic sanctuary dedicated to celebrating and preserving your unique love story. This platform is meticulously engineered to feel like a high-end luxury wedding invitation, a modern interactive Netflix intro, and a starry Bollywood cinematic experience combined.

## 🚀 Key Features

### 1. The Interactive Background Universe (`/src/components/BackgroundWorld.tsx`)
- Fully persistent, highly optimized custom HTML5 Canvas background.
- Emits soft moonlight, starlight constellations, floating pink hearts, fireflies, and delicate tumbling **Madhumalati** blossoms.
- Features a **Surprise Mode** toggle that transforms the atmosphere into a luxurious golden star and heart storm instantly.

### 2. Section I: Heart Galaxy (`/src/components/HeartGalaxy.tsx`)
- High-performance WebGL-inspired Canvas mathematical 2D/3D projection engine.
- Renders **12,000 dense, glowing particles** mathematically shaping a 3D hollow heart.
- Features full real-time mouse and multi-touch depth rotation, proximity-based particle dispersion, and automatic soft reformation.
- Displays glowing customized title text in the center of the heart matrix.

### 3. Section II: Magical Madhumalati Garden (`/src/components/RomanticGarden.tsx`)
- Multi-layer 3D CSS and Framer Motion parallax-driven environment.
- Soft floating flower vines and glowing radial orbs.
- Slideshow of beautiful, reflective romantic phrases scrolling gracefully with user interest.

### 4. Section III: DOB Coordinate Lock (`/src/components/DobLock.tsx`)
- Password-protected coordinate barrier blocking access to private memories until unlocked.
- Offers dual validation: either your partner's specific birthdate (DOB) or a custom secret passcode.
- Features delightful shake responses on mismatch, attempts tracking, and an automated admin bypass mode.

### 5. Section IV: Multi-Level Shayari Popups (`/src/components/ShayariPopups.tsx`)
- Pops up romantic Urdu / Hindi Shayari boxes on glassmorphic glows at random scroll markers.
- Features two interactive prompts: `❤️ Love It` or `🥺 Don't Like It`.
- Clicking `Don't Like It` launches a funny, sweet, and cute 3-level guilt-trip dialogue flow, eventually steering the user back to love!

### 6. Section V: Image Grid Memory Puzzle (`/src/components/ImagePuzzle.tsx`)
- Dynamically slices any memory picture uploaded by the admin into a customizable grid (3x3, 4x4, 5x5).
- Always starts randomized and shuffled. Clicking on any two tiles swaps their physical coordinates.
- Solving the puzzle aligns the universe and triggers a gorgeous fullscreen canvas fireworks and starlight blast, then scrolls down.

### 7. Section VI: Cinematic Vertical Timeline (`/src/components/LoveTimeline.tsx`)
- A beautiful chronological vertical constellation mapping the milestones of your relationship.
- Support for gorgeous pictures, descriptions, specific arrival motions, and playbacks for recorded voice notes.

### 8. Section VII: Luxury Sealed Epistles (`/src/components/LoveLetterSection.tsx`)
- A beautiful 3D vector envelope complete with a glowing red wax seal.
- Clicking the seal rotates the envelope flap, slides out the parchment, and expands it.
- Simulates hand-penned ink typing letters using elegant display cursors.

### 9. Section VIII: Apple-Style Memory Gallery (`/src/components/MemoryGallery.tsx`)
- Responsive masonry grid layout of premium moments.
- Lightbox popup view supporting fast keyboard or touch navigation (previous, next) and sweet caption cards.

### 10. Advanced Music Management (`/src/components/MusicPlayerController.tsx`)
- Floating bottom-right controller loaded with glassmorphism overlays and rotating vinyl graphics.
- Interactive simulated canvas audio visualizer reacting to track states.
- Support for loop, shuffle, volume range slider, and volume presets (Low @ 25%, Medium @ 60%, High @ 100%).
- Section-Based triggers: automatically crossfades designated music soundtracks smoothly based on the viewport location.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, Vite, Tailwind CSS (v4), Framer Motion (`motion`/`react`), Lucide Icons.
- **Backend**: Node.js, Express, tsx, esbuild, native File System DB.
- **Database & Storage**: `db.json` local storage database mapped to PostgreSQL.

---

## 💾 Database Schema (Supabase PostgreSQL migration)

To migrate from the local pre-seeded database to Supabase, run the following SQL scripts in your Supabase SQL Editor:

```sql
-- 1. Create Gallery table
CREATE TABLE gallery_images (
  id TIMESTAMP PRIMARY KEY DEFAULT current_timestamp,
  url TEXT NOT NULL,
  caption TEXT,
  order_index INT NOT NULL
);

-- 2. Create Love Letters table
CREATE TABLE love_letters (
  id TIMESTAMP PRIMARY KEY DEFAULT current_timestamp,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  reveal_animation TEXT DEFAULT 'typing',
  order_index INT NOT NULL
);

-- 3. Create Shayari Popups table
CREATE TABLE shayari_popups (
  id TIMESTAMP PRIMARY KEY DEFAULT current_timestamp,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  shayari TEXT,
  animation_type TEXT,
  priority TEXT,
  is_enabled BOOLEAN DEFAULT TRUE
);

-- 4. Create Music Tracks table
CREATE TABLE music_tracks (
  id TIMESTAMP PRIMARY KEY DEFAULT current_timestamp,
  title TEXT NOT NULL,
  artist TEXT,
  file_url TEXT NOT NULL,
  cover_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  volume INT DEFAULT 60,
  assigned_section TEXT
);

-- 5. Create Timeline table
CREATE TABLE timeline_memories (
  id TIMESTAMP PRIMARY KEY DEFAULT current_timestamp,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT,
  voice_note_url TEXT,
  animation_style TEXT
);
```

---

## ☁️ Deployment Instructions

### Option A: Complete Full-Stack Container (Vite + Node/Express) - Recommended
To run both the server endpoints that back the Admin Panel and the static React assets:
- Dev: `npm run dev` (starts Express + Vite on port 3000)
- Production Build: `npm run build` (builds React assets with Vite and compiles NodeJS endpoints to single `dist/server.cjs` file resolving module resolutions instantly)
- Production Start: `npm run start` (launches server on port 3000)

### Option B: Deploying Frontend to Netlify & Backend to Hugging Face
If you want to split services:
1. **Frontend (Netlify)**:
   - Connect this repository to Netlify.
   - Build Command: `npm run build`
   - Publish Directory: `dist/`
   - Add environment variable: `VITE_API_BASE_URL=https://your-huggingface-space.hf.space`
   - The frontend now uses this variable for all `/api/*` calls, including Google Drive URL conversion and uploads.

2. **Backend (Hugging Face Spaces - FastAPI)**:
   - Upload the contents of `backend-hf/` to a new Hugging Face Space.
   - Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_BUCKET` in the Space secrets.
   - Start with `uvicorn main:app --host 0.0.0.0 --port 7860`.
   - This FastAPI layer exposes the same `/api/db` and `/api/upload` endpoints the React app expects.

3. **Database (Supabase)**:
   - Create the `app_settings` table with `key text primary key` and `value jsonb`.
   - Use the same Supabase project for the backend and for your public images/audio storage bucket.
