import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { FullDatabase } from "./src/types";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");
const UPLOADS_DIR = path.join(process.cwd(), "uploads");

// Ensure uploads folder exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Initial romantic pre-seeded data
const DEFAULT_DATABASE: FullDatabase = {
  gallery: [
    {
      id: "g1",
      url: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=1000&auto=format&fit=crop",
      caption: "The starry night we spent talking about the secrets of the cosmos...",
      orderIndex: 1,
      createdAt: new Date().toISOString()
    },
    {
      id: "g2",
      url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=1000&auto=format&fit=crop",
      caption: "Under the warm golden light of a million little fireflies.",
      orderIndex: 2,
      createdAt: new Date().toISOString()
    },
    {
      id: "g3",
      url: "https://images.unsplash.com/photo-1543257580-7269da773bf5?q=80&w=1000&auto=format&fit=crop",
      caption: "Holding hands and making promises that will last for eternity.",
      orderIndex: 3,
      createdAt: new Date().toISOString()
    }
  ],
  letters: [
    {
      id: "l1",
      title: "My Soulmate, My Universe",
      content: "From the very moment our orbits crossed, my heart knew it had found its home. You are the poetry hidden in every star, the music in every breeze, and the light in my darkest nights. This space is a celebration of us—our laughter, our silent understanding, and the infinite love that grows with every single beat of my heart.\n\nWith all my love, always and forever.",
      revealAnimation: "typing",
      orderIndex: 1
    },
    {
      id: "l2",
      title: "A Promise Written in the Stars",
      content: "I promise to walk beside you through every season of life. To celebrate your joys, to comfort you in your sorrows, and to look at you with the same wonder as the day I first realized I was falling for you. Our love is a melody that plays softly, weaving its way through the tapestry of time itself.",
      revealAnimation: "slide-up",
      orderIndex: 2
    }
  ],
  popups: [
    {
      id: "p1",
      title: "A Poetic Blessing ❤️",
      message: "May our moments together shine brighter than the most radiant solar flares of our lives.",
      shayari: "Kuch khas hai tumhari saanso me jo mujhe behka jata hai,\nTumhare paas aane se hi ye dil sadiyo ke geet gata hai...",
      animationType: "heart-drift",
      priority: "high",
      isEnabled: true
    },
    {
      id: "p2",
      title: "Celestial Connection ✨",
      message: "The stars align in perfect harmony whenever you smile.",
      shayari: "Tumhare muskuraane ki thandi chandni me bheege rhe hum,\nIshq hota hai kya, tumse milke hi jaan paaye hum...",
      animationType: "pop-up",
      priority: "medium",
      isEnabled: true
    }
  ],
  dobLock: {
    dob: "2000-01-01",
    customPasscode: "143",
    successMessage: "Access granted to the sanctuary of our memories...",
    failureMessage: "Our coordinates don't match yet, try entering the right date, my love.",
    attemptsAllowed: 10,
    isEnabled: true
  },
  puzzle: {
    imageUrl: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=1000&auto=format&fit=crop",
    gridSize: 3,
    difficulty: "medium"
  },
  music: [
    {
      id: "m1",
      title: "Melody of the Cosmos",
      artist: "Foreververse",
      description: "A soft, majestic ambient track with celestial violins and dream piano pads.",
      fileUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      coverUrl: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=300&auto=format&fit=crop",
      isActive: true,
      autoplay: true,
      loop: true,
      volume: 60,
      assignedSection: "global",
      createdAt: new Date().toISOString()
    },
    {
      id: "m2",
      title: "Heartbeat Resonance",
      artist: "Foreververse",
      description: "Dynamic ambient piano for Section 1 - Heart Galaxy.",
      fileUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
      coverUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=300&auto=format&fit=crop",
      isActive: true,
      autoplay: false,
      loop: true,
      volume: 50,
      assignedSection: "galaxy",
      createdAt: new Date().toISOString()
    },
    {
      id: "m3",
      title: "Romantic Garden Theme",
      artist: "Dreaming Whispers",
      description: "Soft flute and acoustic cords for Section 2 - Romantic Garden.",
      fileUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
      coverUrl: "https://images.unsplash.com/photo-1507504038482-76210374c545?q=80&w=300&auto=format&fit=crop",
      isActive: true,
      autoplay: false,
      loop: true,
      volume: 50,
      assignedSection: "garden",
      createdAt: new Date().toISOString()
    },
    {
      id: "m4",
      title: "Golden Hour Puzzle Solution",
      artist: "Vibrant Hearts",
      description: "Celebratory orchestral swell when puzzle is solved.",
      fileUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
      coverUrl: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?q=80&w=300&auto=format&fit=crop",
      isActive: true,
      autoplay: false,
      loop: false,
      volume: 80,
      assignedSection: "puzzle",
      createdAt: new Date().toISOString()
    },
    {
      id: "m5",
      title: "Surprise Finale Climax",
      artist: "Celestial Symphony",
      description: "Powerful cinematic emotional soundtrack for the Final Milestone.",
      fileUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
      coverUrl: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=300&auto=format&fit=crop",
      isActive: true,
      autoplay: false,
      loop: true,
      volume: 70,
      assignedSection: "finale",
      createdAt: new Date().toISOString()
    }
  ],
  timeline: [
    {
      id: "t1",
      date: "August 15, 2024",
      title: "The First Gaze",
      description: "The universe stopped spinning for a second when our eyes first met. It felt as if time had prepared us both for that exact alignment.",
      photoUrl: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?q=80&w=800&auto=format&fit=crop",
      animationStyle: "scale"
    },
    {
      id: "t2",
      date: "November 23, 2024",
      title: "Walking Under Moonlight",
      description: "A cold winter evening that we turned warm by sharing a single cup of tea and talking for hours with our fingers lightly touching.",
      photoUrl: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=800&auto=format&fit=crop",
      animationStyle: "glow"
    },
    {
      id: "t3",
      date: "February 14, 2025",
      title: "Our Whispered Promise",
      description: "When we didn't need words to explain how deep our souls had intertwined. Just a soft hold and the entire world faded away into the shadows.",
      photoUrl: "https://images.unsplash.com/photo-1507504038482-76210374c545?q=80&w=800&auto=format&fit=crop",
      animationStyle: "slide"
    }
  ],
  settings: {
    finalMessage: "You are my forever. From the depths of the earth to the farthest corners of the multiverse, my soul will always choose yours. Thank you for being my constant, my universe, my eternity. ❤️",
    surpriseModeEnabled: false,
    currentUniverseName: "My Universe"
  },
  users: [
    {
      id: "u1",
      username: "love",
      password: "love",
      displayName: "My Love",
      customMessage: "Welcome to our sacred stardust loop where every second belongs to you. ❤️",
      isEnabled: true,
      createdAt: new Date().toISOString()
    },
    {
      id: "u2",
      username: "soulmate",
      password: "soulmate",
      displayName: "Soulmate",
      customMessage: "The stars have aligned once more. Glad you logged into our private cosmos. ✨",
      isEnabled: true,
      createdAt: new Date().toISOString()
    }
  ]
};

// Helper load/write database
function readDatabase(): FullDatabase {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(data);
      // Migrate users field if missing in existing db.json
      if (!parsed.users) {
        parsed.users = DEFAULT_DATABASE.users;
        writeDatabase(parsed);
      }
      return parsed;
    }
  } catch (error) {
    console.error("Failed to read db.json, returning default", error);
  }
  
  // Write default db if it doesn't exist
  writeDatabase(DEFAULT_DATABASE);
  return DEFAULT_DATABASE;
}

function writeDatabase(db: FullDatabase) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to write to db.json", error);
  }
}

// Ensure database file is generated immediately
readDatabase();

// Middleware
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Serve static uploaded files
app.use("/uploads", express.static(UPLOADS_DIR));

// === REST Endpoints for Admin and User Panels ===

// Get complete DB
app.get("/api/db", (req, res) => {
  res.json(readDatabase());
});

// Reset database to initial romantic preseed
app.post("/api/db/reset", (req, res) => {
  writeDatabase(DEFAULT_DATABASE);
  res.json({ success: true, db: DEFAULT_DATABASE });
});

// Update gallery
app.post("/api/db/gallery", (req, res) => {
  const db = readDatabase();
  db.gallery = req.body;
  writeDatabase(db);
  res.json({ success: true, gallery: db.gallery });
});

// Update love letters
app.post("/api/db/letters", (req, res) => {
  const db = readDatabase();
  db.letters = req.body;
  writeDatabase(db);
  res.json({ success: true, letters: db.letters });
});

// Update shayari popups
app.post("/api/db/popups", (req, res) => {
  const db = readDatabase();
  db.popups = req.body;
  writeDatabase(db);
  res.json({ success: true, popups: db.popups });
});

// Update DOB lock settings
app.post("/api/db/dobLock", (req, res) => {
  const db = readDatabase();
  db.dobLock = req.body;
  writeDatabase(db);
  res.json({ success: true, dobLock: db.dobLock });
});

// Update puzzle settings
app.post("/api/db/puzzle", (req, res) => {
  const db = readDatabase();
  db.puzzle = req.body;
  writeDatabase(db);
  res.json({ success: true, puzzle: db.puzzle });
});

// Update music tracks
app.post("/api/db/music", (req, res) => {
  const db = readDatabase();
  db.music = req.body;
  writeDatabase(db);
  res.json({ success: true, music: db.music });
});

// Update timeline memories
app.post("/api/db/timeline", (req, res) => {
  const db = readDatabase();
  db.timeline = req.body;
  writeDatabase(db);
  res.json({ success: true, timeline: db.timeline });
});

// Update general settings
app.post("/api/db/settings", (req, res) => {
  const db = readDatabase();
  db.settings = { ...db.settings, ...req.body };
  writeDatabase(db);
  res.json({ success: true, settings: db.settings });
});

// Update database users
app.post("/api/db/users", (req, res) => {
  const db = readDatabase();
  db.users = req.body;
  writeDatabase(db);
  res.json({ success: true, users: db.users });
});

// Handle local file upload (base64 from react, saving to disk)
app.post("/api/upload", (req, res) => {
  const { name, type, data } = req.body; // data is base64 string
  if (!name || !data) {
    return res.status(400).json({ error: "Missing file name or file data." });
  }

  try {
    const fileBuffer = Buffer.from(data, "base64");
    const uniqueName = `${Date.now()}_${name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    const filePath = path.join(UPLOADS_DIR, uniqueName);
    fs.writeFileSync(filePath, fileBuffer);
    
    const fileUrl = `/uploads/${uniqueName}`;
    res.json({ success: true, url: fileUrl });
  } catch (error: any) {
    console.error("Upload error:", error);
    res.status(500).json({ error: error.message || "Failed to upload file." });
  }
});

async function startServer() {
  // Vite integration middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Support correct static uploads in prod too
    app.use("/uploads", express.static(UPLOADS_DIR));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Foreververse Server running on http://0.0.0.0:${PORT}`);
    console.log(`Current environment: ${process.env.NODE_ENV || "development"}`);
  });
}

startServer();
