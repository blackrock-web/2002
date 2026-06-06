export interface GalleryImage {
  id: string;
  url: string;
  caption: string;
  orderIndex: number;
  createdAt: string;
}

export interface LoveLetter {
  id: string;
  title: string;
  content: string;
  revealAnimation: 'fade' | 'typing' | 'slide-up';
  orderIndex: number;
}

export interface ShayariPopup {
  id: string;
  title: string;
  message: string;
  shayari: string;
  animationType: 'pop-up' | 'slide-in' | 'heart-drift';
  priority: 'low' | 'medium' | 'high';
  isEnabled: boolean;
}

export interface DobLockSettings {
  dob: string; // YYYY-MM-DD
  customPasscode: string;
  successMessage: string;
  failureMessage: string;
  attemptsAllowed: number;
  isEnabled: boolean;
}

export interface PuzzleSettings {
  imageUrl: string;
  gridSize: 3 | 4 | 5; // e.g., 3x3, 4x4, 5x5
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  description: string;
  fileUrl: string;
  coverUrl: string;
  isActive: boolean;
  autoplay: boolean;
  loop: boolean;
  volume: number; // 0-100
  assignedSection: 'global' | 'galaxy' | 'garden' | 'puzzle' | 'letters' | 'finale';
  createdAt: string;
}

export interface TimelineMemory {
  id: string;
  date: string;
  title: string;
  description: string;
  photoUrl: string;
  voiceNoteUrl?: string;
  animationStyle: 'fade' | 'slide' | 'scale' | 'glow';
}

export interface AppSettings {
  finalMessage: string;
  surpriseModeEnabled: boolean;
  currentUniverseName: string;
}

export interface UserRecord {
  id: string;
  username: string;
  password: string;
  displayName: string;
  customMessage?: string;
  isEnabled: boolean;
  createdAt: string;
}

export interface FullDatabase {
  gallery: GalleryImage[];
  letters: LoveLetter[];
  popups: ShayariPopup[];
  dobLock: DobLockSettings;
  puzzle: PuzzleSettings;
  music: MusicTrack[];
  timeline: TimelineMemory[];
  settings: AppSettings;
  users?: UserRecord[];
}
