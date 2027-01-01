import fs from "fs";
import path from "path";

export interface StoredUser {
  userId: string;
  userName: string;
  userImageSrc: string;
  activeCourseId: number | null;
  hearts: number;
  points: number;
  streak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  dailyXpHistory?: Record<string, number>; // YYYY-MM-DD -> XP earned that day
  lessonsCompleted: number;
  isPro: boolean;
  completedChallengeIds: number[];
  acedLessonIds?: number[];
  isBot?: boolean;
}

interface StoreFile {
  users: Record<string, StoredUser>;
}

const DATA_DIR = path.join(process.cwd(), ".trilingo-data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

let memoryStore: StoreFile | null = null;
let diskWritable = true;

const SEED_LEADERBOARD_USERS: StoredUser[] = [
  {
    userId: "seed-kenji",
    userName: "Kenji Takahashi",
    userImageSrc: "/boy.svg",
    activeCourseId: 1,
    hearts: 5,
    points: 540,
    streak: 14,
    lastActiveDate: null,
    lessonsCompleted: 12,
    isPro: true,
    completedChallengeIds: [],
    acedLessonIds: [],
    isBot: true,
  },
  {
    userId: "seed-meiling",
    userName: "Mei-Ling Wu",
    userImageSrc: "/girl.svg",
    activeCourseId: 2,
    hearts: 5,
    points: 410,
    streak: 9,
    lastActiveDate: null,
    lessonsCompleted: 9,
    isPro: false,
    completedChallengeIds: [],
    acedLessonIds: [],
    isBot: true,
  },
  {
    userId: "seed-dmitri",
    userName: "Dmitri Volkov",
    userImageSrc: "/man.svg",
    activeCourseId: 3,
    hearts: 5,
    points: 290,
    streak: 6,
    lastActiveDate: null,
    lessonsCompleted: 7,
    isPro: false,
    completedChallengeIds: [],
    acedLessonIds: [],
    isBot: true,
  },
  {
    userId: "seed-sofia",
    userName: "Sofía Morales",
    userImageSrc: "/woman.svg",
    activeCourseId: 4,
    hearts: 5,
    points: 180,
    streak: 4,
    lastActiveDate: null,
    lessonsCompleted: 4,
    isPro: false,
    completedChallengeIds: [],
    acedLessonIds: [],
    isBot: true,
  },
  {
    userId: "seed-robo",
    userName: "Polyglot Bot",
    userImageSrc: "/robot.svg",
    activeCourseId: 2,
    hearts: 5,
    points: 90,
    streak: 2,
    lastActiveDate: null,
    lessonsCompleted: 2,
    isPro: false,
    completedChallengeIds: [],
    acedLessonIds: [],
    isBot: true,
  },
  {
    userId: "seed-elena",
    userName: "Elena Petrova",
    userImageSrc: "/mascot.svg",
    activeCourseId: 1,
    hearts: 5,
    points: 40,
    streak: 1,
    lastActiveDate: null,
    lessonsCompleted: 1,
    isPro: false,
    completedChallengeIds: [],
    acedLessonIds: [],
    isBot: true,
  },
];

function createDefaultStore(): StoreFile {
  const users: Record<string, StoredUser> = {};
  for (const bot of SEED_LEADERBOARD_USERS) {
    users[bot.userId] = { ...bot };
  }
  return { users };
}

function readStore(): StoreFile {
  if (!diskWritable && memoryStore) {
    return memoryStore;
  }
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initial = memoryStore ?? createDefaultStore();
      memoryStore = initial;
      writeStore(initial);
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as StoreFile;
    if (!parsed || typeof parsed !== "object" || !parsed.users) {
      const initial = createDefaultStore();
      memoryStore = initial;
      writeStore(initial);
      return initial;
    }
    // Ensure seed learners exist if file was wiped
    let mutated = false;
    for (const bot of SEED_LEADERBOARD_USERS) {
      if (!parsed.users[bot.userId]) {
        parsed.users[bot.userId] = { ...bot };
        mutated = true;
      }
    }
    memoryStore = parsed;
    if (mutated) writeStore(parsed);
    return parsed;
  } catch {
    if (!memoryStore) {
      memoryStore = createDefaultStore();
    }
    writeStore(memoryStore);
    return memoryStore;
  }
}

function writeStore(store: StoreFile): void {
  memoryStore = store;
  if (!diskWritable) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${DATA_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), "utf8");
    fs.renameSync(tmpFile, DATA_FILE);
  } catch {
    // Graceful fallback to in-memory storage in read-only cloud sandboxes (e.g. Google AI Studio)
    diskWritable = false;
  }
}

export function getStoredUser(userId: string): StoredUser | null {
  const store = readStore();
  return store.users[userId] ?? null;
}

export function ensureStoredUser(
  userId: string,
  defaults?: { userName?: string; userImageSrc?: string; activeCourseId?: number | null }
): StoredUser {
  const store = readStore();
  if (!store.users[userId]) {
    store.users[userId] = {
      userId,
      userName: defaults?.userName?.trim() || "Learner",
      userImageSrc: defaults?.userImageSrc || "/mascot.svg",
      activeCourseId: defaults?.activeCourseId ?? 1,
      hearts: 5,
      points: 0,
      streak: 1,
      lastActiveDate: new Date().toISOString().slice(0, 10),
      lessonsCompleted: 0,
      isPro: false,
      completedChallengeIds: [],
      acedLessonIds: [],
    };
    writeStore(store);
  }
  return store.users[userId];
}

export function updateStoredUser(
  userId: string,
  updater: (user: StoredUser) => StoredUser
): StoredUser {
  const store = readStore();
  const existing = store.users[userId] ?? {
    userId,
    userName: "Learner",
    userImageSrc: "/mascot.svg",
    activeCourseId: 1,
    hearts: 5,
    points: 0,
    streak: 1,
    lastActiveDate: new Date().toISOString().slice(0, 10),
    lessonsCompleted: 0,
    isPro: false,
    completedChallengeIds: [],
    acedLessonIds: [],
  };
  const updated = updater(existing);
  store.users[userId] = updated;
  writeStore(store);
  return updated;
}

export function listAllUsers(): StoredUser[] {
  const store = readStore();
  return Object.values(store.users);
}

export function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}
