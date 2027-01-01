import { CURRICULUM } from "./curriculum";

export type MedalTier = "gold" | "silver" | "bronze" | null;

export interface DailyLeaderboardEntry {
  userId: string;
  userName: string;
  userImageSrc: string;
  courseTitle: string;
  courseFlag: string;
  streak: number;
  dailyPoints: number;
  totalPoints: number;
  rank: number;
  medal: MedalTier;
  statusTag: string;
  isCurrentUser: boolean;
}

export interface WeeklyChampionEntry {
  userId: string;
  userName: string;
  userImageSrc: string;
  courseTitle: string;
  courseFlag: string;
  golds: number;
  silvers: number;
  bronzes: number;
  weeklyPoints: number;
  totalPoints: number;
  streak: number;
  rank: number;
  isCurrentUser: boolean;
  isChampionOfTheWeek: boolean;
}

export interface DayPodiumSummary {
  dateKey: string;
  dayLabel: string;
  isToday: boolean;
  goldUserName: string;
  goldIsCurrentUser: boolean;
  goldXp: number;
}

export interface CompetitiveLeaderboardSnapshot {
  todayKey: string;
  weekLabel: string;
  hoursLeftToday: number;
  dailyStandings: DailyLeaderboardEntry[];
  weeklyStandings: WeeklyChampionEntry[];
  allTimeStandings: DailyLeaderboardEntry[];
  championOfTheWeek: WeeklyChampionEntry;
  dayByDayWinners: DayPodiumSummary[];
  userDailyRank: number;
  userDailyXp: number;
  userDailyMedal: MedalTier;
  chaseMessage: string;
}

interface RivalProfile {
  userId: string;
  userName: string;
  userImageSrc: string;
  courseId: number;
  baseTotalPoints: number;
  streak: number;
  dailyPace: number; // relative competitiveness 0.7 - 1.25
  seedOffset: number;
  tags: string[];
}

const RIVAL_PROFILES: RivalProfile[] = [
  {
    userId: "seed-kenji",
    userName: "Kenji Takahashi",
    userImageSrc: "/boy.svg",
    courseId: 1,
    baseTotalPoints: 620,
    streak: 16,
    dailyPace: 1.18,
    seedOffset: 11,
    tags: ["🔥 Chasing Gold", "⚡ Just finished a unit", "📖 Reading Caracas stories"],
  },
  {
    userId: "seed-meiling",
    userName: "Mei-Ling Wu",
    userImageSrc: "/girl.svg",
    courseId: 2,
    baseTotalPoints: 510,
    streak: 11,
    dailyPace: 1.12,
    seedOffset: 29,
    tags: ["🎯 Perfect accuracy", "⚡ Hiragana sprint", "🔥 11-day streak"],
  },
  {
    userId: "seed-mateo",
    userName: "Mateo Rojas",
    userImageSrc: "/man.svg",
    courseId: 1,
    baseTotalPoints: 430,
    streak: 8,
    dailyPace: 1.05,
    seedOffset: 43,
    tags: ["⚾ Baseball story fan", "⚡ Flashcard blitz", "🔥 Climbing fast"],
  },
  {
    userId: "seed-dmitri",
    userName: "Dmitri Volkov",
    userImageSrc: "/man.svg",
    courseId: 3,
    baseTotalPoints: 340,
    streak: 7,
    dailyPace: 0.96,
    seedOffset: 61,
    tags: ["🎙️ Speaking drills", "📖 Night market reader", "⚡ Daily grind"],
  },
  {
    userId: "seed-sofia",
    userName: "Sofía Morales",
    userImageSrc: "/woman.svg",
    courseId: 4,
    baseTotalPoints: 250,
    streak: 5,
    dailyPace: 0.88,
    seedOffset: 79,
    tags: ["🔤 Cyrillic pro", "⚡ Match pairs streak", "🔥 On the podium hunt"],
  },
  {
    userId: "seed-robo",
    userName: "Polyglot Bot",
    userImageSrc: "/robot.svg",
    courseId: 2,
    baseTotalPoints: 160,
    streak: 3,
    dailyPace: 0.76,
    seedOffset: 97,
    tags: ["🤖 Warm-up laps", "⚡ Listening mode", "📖 Parallel reading"],
  },
  {
    userId: "seed-elena",
    userName: "Elena Petrova",
    userImageSrc: "/mascot.svg",
    courseId: 1,
    baseTotalPoints: 95,
    streak: 2,
    dailyPace: 0.65,
    seedOffset: 113,
    tags: ["🌱 Fresh start", "🃏 Flipping flashcards", "☕ Morning study"],
  },
];

const SHORT_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Returns Monday..Sunday date info for the current week containing `now`.
 */
function getCurrentWeekDays(now: Date) {
  const day = now.getDay(); // 0=Sun, 1=Mon..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);

  const days: { dateKey: string; dayLabel: string; dateObj: Date }[] = [];
  for (let i = 0; i < 7; i++) {
    const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    days.push({
      dateKey: formatDateKey(dt),
      dayLabel: SHORT_DAYS[i],
      dateObj: dt,
    });
  }

  const weekLabel = `${SHORT_MONTHS[monday.getMonth()]} ${monday.getDate()} – ${SHORT_MONTHS[sunday.getMonth()]} ${sunday.getDate()}`;
  return { days, weekLabel };
}

/**
 * Computes a deterministic, competitive daily XP score for a rival on a given day.
 * On `today`, scores ramp organically with the hour of the day so the race feels alive!
 */
function computeRivalDailyXp(
  rival: RivalProfile,
  dateKey: string,
  isToday: boolean,
  currentHour: number
): number {
  const h = hashString(`${rival.userId}:${dateKey}`);
  // Base full-day XP varies daily between ~55 and ~185 XP so different rivals trade Gold each day
  const dailyBurst = (h % 95) + 45;
  const fullDayXp = Math.round((dailyBurst * rival.dailyPace) / 5) * 5;

  if (!isToday) {
    return fullDayXp;
  }

  // Ramp between 38% (early morning) and 100% (late evening)
  const progress = Math.min(1, 0.38 + (currentHour / 22) * 0.62);
  const liveXp = Math.max(15, Math.round((fullDayXp * progress) / 5) * 5);
  return liveXp;
}

export interface CurrentLearnerInput {
  userId: string;
  userName: string;
  userImageSrc: string;
  activeCourseId: number | null;
  points: number;
  streak: number;
  dailyXpHistory?: Record<string, number>;
}

/**
 * Builds the full Competitive Daily Leaderboard (Gold/Silver/Bronze for 1st/2nd/3rd)
 * and Weekly Medal Table crowning the Champion of the Week (most Golds in the week).
 */
export function buildCompetitiveLeaderboard(
  learner: CurrentLearnerInput,
  now = new Date()
): CompetitiveLeaderboardSnapshot {
  const todayKey = formatDateKey(now);
  const currentHour = now.getHours();
  const hoursLeftToday = Math.max(1, 24 - currentHour);
  const { days: weekDays, weekLabel } = getCurrentWeekDays(now);

  const userHistory = learner.dailyXpHistory ?? {};
  const userCourse =
    CURRICULUM.find((c) => c.id === learner.activeCourseId) ?? CURRICULUM[0];

  // Build contender metadata map
  const contenders = [
    ...RIVAL_PROFILES.map((r) => {
      const course = CURRICULUM.find((c) => c.id === r.courseId) ?? CURRICULUM[0];
      return {
        userId: r.userId,
        userName: r.userName,
        userImageSrc: r.userImageSrc,
        courseTitle: course.title,
        courseFlag: course.imageSrc,
        streak: r.streak,
        baseTotalPoints: r.baseTotalPoints,
        rival: r as RivalProfile | null,
        isCurrentUser: false,
      };
    }),
    {
      userId: learner.userId,
      userName: learner.userName,
      userImageSrc: learner.userImageSrc,
      courseTitle: userCourse.title,
      courseFlag: userCourse.imageSrc,
      streak: learner.streak,
      baseTotalPoints: learner.points,
      rival: null as RivalProfile | null,
      isCurrentUser: true,
    },
  ];

  // Accumulate weekly Gold / Silver / Bronze & weekly XP from Monday through Today
  const medalTotals = new Map<
    string,
    { golds: number; silvers: number; bronzes: number; weeklyPoints: number }
  >();
  for (const c of contenders) {
    medalTotals.set(c.userId, { golds: 0, silvers: 0, bronzes: 0, weeklyPoints: 0 });
  }

  const dayByDayWinners: DayPodiumSummary[] = [];
  let todayRanked: { userId: string; dailyPoints: number }[] = [];

  for (const day of weekDays) {
    if (day.dateKey > todayKey) break; // Future days of the week haven't happened yet
    const isToday = day.dateKey === todayKey;

    const dayScores = contenders
      .map((c) => {
        const xp = c.isCurrentUser
          ? Math.max(0, userHistory[day.dateKey] ?? 0)
          : computeRivalDailyXp(c.rival!, day.dateKey, isToday, currentHour);
        return {
          userId: c.userId,
          userName: c.userName,
          isCurrentUser: c.isCurrentUser,
          dailyPoints: xp,
        };
      })
      .sort((a, b) => {
        if (b.dailyPoints !== a.dailyPoints) return b.dailyPoints - a.dailyPoints;
        // Tie-breaker favors the real learner!
        if (a.isCurrentUser) return -1;
        if (b.isCurrentUser) return 1;
        return a.userName.localeCompare(b.userName);
      });

    if (isToday) {
      todayRanked = dayScores;
    }

    // Award daily Gold (#1), Silver (#2), Bronze (#3)
    dayScores.forEach((entry, idx) => {
      const bucket = medalTotals.get(entry.userId)!;
      bucket.weeklyPoints += entry.dailyPoints;
      if (idx === 0) bucket.golds += 1;
      else if (idx === 1) bucket.silvers += 1;
      else if (idx === 2) bucket.bronzes += 1;
    });

    const winner = dayScores[0];
    if (winner) {
      dayByDayWinners.push({
        dateKey: day.dateKey,
        dayLabel: day.dayLabel,
        isToday,
        goldUserName: winner.userName,
        goldIsCurrentUser: winner.isCurrentUser,
        goldXp: winner.dailyPoints,
      });
    }
  }

  // Build Today's Daily Standings
  const dailyXpMap = new Map(todayRanked.map((e) => [e.userId, e.dailyPoints]));
  const dailyStandings: DailyLeaderboardEntry[] = contenders
    .map((c) => {
      const dailyPoints = dailyXpMap.get(c.userId) ?? 0;
      const weeklyExtra = medalTotals.get(c.userId)?.weeklyPoints ?? 0;
      const totalPoints = c.isCurrentUser
        ? learner.points
        : c.baseTotalPoints + Math.round(weeklyExtra * 0.4);
      const tagIdx =
        (hashString(`${c.userId}:${todayKey}`) + currentHour) %
        (c.rival?.tags.length ?? 1);
      const statusTag = c.isCurrentUser
        ? dailyPoints > 0
          ? `🔥 +${dailyPoints} XP today`
          : "⚡ Ready to climb!"
        : c.rival!.tags[tagIdx];

      return {
        userId: c.userId,
        userName: c.userName,
        userImageSrc: c.userImageSrc,
        courseTitle: c.courseTitle,
        courseFlag: c.courseFlag,
        streak: c.streak,
        dailyPoints,
        totalPoints,
        rank: 0,
        medal: null as MedalTier,
        statusTag,
        isCurrentUser: c.isCurrentUser,
      };
    })
    .sort((a, b) => {
      if (b.dailyPoints !== a.dailyPoints) return b.dailyPoints - a.dailyPoints;
      if (a.isCurrentUser) return -1;
      if (b.isCurrentUser) return 1;
      return b.totalPoints - a.totalPoints;
    })
    .map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
      medal: idx === 0 ? "gold" : idx === 1 ? "silver" : idx === 2 ? "bronze" : null,
    }));

  // Build Weekly Champion Standings (most Golds in the week -> Silvers -> Bronzes -> Weekly XP)
  const weeklyStandings: WeeklyChampionEntry[] = contenders
    .map((c) => {
      const bucket = medalTotals.get(c.userId)!;
      const totalPoints = c.isCurrentUser
        ? learner.points
        : c.baseTotalPoints + Math.round(bucket.weeklyPoints * 0.4);
      return {
        userId: c.userId,
        userName: c.userName,
        userImageSrc: c.userImageSrc,
        courseTitle: c.courseTitle,
        courseFlag: c.courseFlag,
        golds: bucket.golds,
        silvers: bucket.silvers,
        bronzes: bucket.bronzes,
        weeklyPoints: bucket.weeklyPoints,
        totalPoints,
        streak: c.streak,
        rank: 0,
        isCurrentUser: c.isCurrentUser,
        isChampionOfTheWeek: false,
      };
    })
    .sort((a, b) => {
      if (b.golds !== a.golds) return b.golds - a.golds;
      if (b.silvers !== a.silvers) return b.silvers - a.silvers;
      if (b.bronzes !== a.bronzes) return b.bronzes - a.bronzes;
      if (b.weeklyPoints !== a.weeklyPoints) return b.weeklyPoints - a.weeklyPoints;
      if (a.isCurrentUser) return -1;
      if (b.isCurrentUser) return 1;
      return b.totalPoints - a.totalPoints;
    })
    .map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
      isChampionOfTheWeek: idx === 0,
    }));

  // Build All-Time Standings
  const allTimeStandings: DailyLeaderboardEntry[] = [...dailyStandings]
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
      medal: idx === 0 ? "gold" : idx === 1 ? "silver" : idx === 2 ? "bronze" : null,
    }));

  const userDailyEntry =
    dailyStandings.find((e) => e.isCurrentUser) ?? dailyStandings[dailyStandings.length - 1];
  const championOfTheWeek = weeklyStandings[0];

  let chaseMessage = "";
  if (userDailyEntry.rank === 1) {
    const second = dailyStandings[1];
    const lead = Math.max(0, userDailyEntry.dailyPoints - (second?.dailyPoints ?? 0));
    chaseMessage =
      lead > 0
        ? `You hold 🥇 Gold today! +${lead} XP ahead of ${second?.userName ?? "2nd place"}.`
        : "You're tied for 🥇 Gold today — earn 10 XP to pull ahead!";
  } else if (userDailyEntry.rank === 2) {
    const first = dailyStandings[0];
    const gap = Math.max(5, first.dailyPoints - userDailyEntry.dailyPoints + 5);
    chaseMessage = `You hold 🥈 Silver today! Earn ${gap} XP to overtake ${first.userName} for 🥇 Gold.`;
  } else if (userDailyEntry.rank === 3) {
    const second = dailyStandings[1];
    const gap = Math.max(5, second.dailyPoints - userDailyEntry.dailyPoints + 5);
    chaseMessage = `You hold 🥉 Bronze today! Earn ${gap} XP to take 🥈 Silver from ${second.userName}.`;
  } else {
    const third = dailyStandings[2];
    const gap = Math.max(5, (third?.dailyPoints ?? 30) - userDailyEntry.dailyPoints + 5);
    chaseMessage = `You're #${userDailyEntry.rank} today — earn ${gap} XP to reach the 🥉 Bronze podium!`;
  }

  return {
    todayKey,
    weekLabel,
    hoursLeftToday,
    dailyStandings,
    weeklyStandings,
    allTimeStandings,
    championOfTheWeek,
    dayByDayWinners,
    userDailyRank: userDailyEntry.rank,
    userDailyXp: userDailyEntry.dailyPoints,
    userDailyMedal: userDailyEntry.medal,
    chaseMessage,
  };
}
