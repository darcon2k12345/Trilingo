"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Clock,
  Crown,
  Flame,
  Medal,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";

import {
  CompetitiveLeaderboardSnapshot,
  MedalTier,
} from "@/lib/leaderboard";
import { cn } from "@/lib/utils";

type Props = {
  snapshot: CompetitiveLeaderboardSnapshot;
};

type ViewTab = "today" | "weekly" | "alltime";

function MedalBadge({ medal, rank }: { medal: MedalTier; rank: number }) {
  if (medal === "gold") {
    return (
      <span className="inline-flex items-center gap-x-1 px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-extrabold">
        🥇 Gold
      </span>
    );
  }
  if (medal === "silver") {
    return (
      <span className="inline-flex items-center gap-x-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-300 text-slate-700 text-[11px] font-extrabold">
        🥈 Silver
      </span>
    );
  }
  if (medal === "bronze") {
    return (
      <span className="inline-flex items-center gap-x-1 px-2 py-0.5 rounded-full bg-orange-100 border border-orange-300 text-orange-800 text-[11px] font-extrabold">
        🥉 Bronze
      </span>
    );
  }
  return (
    <span className="text-sm font-extrabold text-slate-400">#{rank}</span>
  );
}

export const LeaderboardClient = ({ snapshot }: Props) => {
  const [tab, setTab] = useState<ViewTab>("today");

  const { championOfTheWeek, dailyStandings, weeklyStandings, allTimeStandings } =
    snapshot;

  const first = dailyStandings[0];
  const second = dailyStandings[1];
  const third = dailyStandings[2];

  return (
    <div className="w-full space-y-5 pb-20 lg:pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-extrabold text-neutral-800 text-2xl lg:text-3xl flex items-center gap-x-2">
            <Trophy className="h-7 w-7 text-amber-500" />
            Daily &amp; Weekly League
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Win daily 🥇 Gold, 🥈 Silver &amp; 🥉 Bronze podiums — most Golds this week wins Champion of the Week!
          </p>
        </div>
        <span className="self-start sm:self-center inline-flex items-center gap-x-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold whitespace-nowrap">
          <Clock className="h-3.5 w-3.5" />
          {snapshot.hoursLeftToday}h left today
        </span>
      </div>

      {/* CHAMPION OF THE WEEK HERO CARD */}
      <div
        id="champion-of-the-week-card"
        className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 p-5 shadow-sm space-y-3"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-x-1.5 px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-extrabold uppercase tracking-wide shadow-sm">
            <Crown className="h-3.5 w-3.5 fill-current" />
            Champion of the Week
          </span>
          <span className="text-xs font-extrabold text-amber-800">
            {snapshot.weekLabel}
          </span>
        </div>

        <div className="flex items-center gap-x-4">
          <div className="relative shrink-0">
            <div className="h-16 w-16 rounded-full bg-white border-4 border-amber-400 shadow-sm flex items-center justify-center overflow-hidden">
              <Image
                src={championOfTheWeek.userImageSrc}
                alt={championOfTheWeek.userName}
                width={52}
                height={52}
                className="object-contain"
              />
            </div>
            <span className="absolute -top-2 -right-1 text-lg">👑</span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-x-2 flex-wrap">
              <h2 className="text-xl font-extrabold text-neutral-900 truncate">
                {championOfTheWeek.userName}
              </h2>
              {championOfTheWeek.isCurrentUser && (
                <span className="px-2 py-0.5 rounded-full bg-green-500 text-white text-[10px] font-extrabold uppercase">
                  You!
                </span>
              )}
            </div>
            <p className="text-xs font-bold text-amber-900 mt-0.5">
              Leading the week with{" "}
              <span className="font-extrabold">
                {championOfTheWeek.golds}{" "}
                {championOfTheWeek.golds === 1 ? "Gold" : "Golds"}
              </span>{" "}
              · {championOfTheWeek.weeklyPoints} Weekly XP
            </p>
            <div className="flex items-center gap-x-2 mt-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-amber-300 text-xs font-extrabold text-amber-800">
                🥇 {championOfTheWeek.golds}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-300 text-xs font-extrabold text-slate-700">
                🥈 {championOfTheWeek.silvers}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-orange-300 text-xs font-extrabold text-orange-800">
                🥉 {championOfTheWeek.bronzes}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* TODAY'S PODIUM (1st Gold, 2nd Silver, 3rd Bronze) */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-x-1.5">
            <Zap className="h-4 w-4 text-amber-500 fill-amber-400" />
            Today&apos;s Podium ({snapshot.todayKey})
          </p>
          <span className="text-xs font-extrabold text-green-700 bg-green-50 border border-green-200 px-2.5 py-0.5 rounded-full">
            Your Daily XP: {snapshot.userDailyXp} XP
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 items-end pt-2">
          {/* 2nd Place - Silver */}
          {second && (
            <div className="rounded-2xl border-2 border-slate-300 bg-gradient-to-b from-slate-50 to-slate-100 p-3 text-center space-y-1.5">
              <span className="text-xl block">🥈</span>
              <div className="h-11 w-11 rounded-full bg-white border-2 border-slate-400 mx-auto flex items-center justify-center overflow-hidden">
                <Image
                  src={second.userImageSrc}
                  alt={second.userName}
                  width={36}
                  height={36}
                  className="object-contain"
                />
              </div>
              <p className="font-extrabold text-xs text-neutral-800 truncate">
                {second.userName}
              </p>
              <p className="text-[11px] font-extrabold text-slate-600">
                {second.dailyPoints} XP
              </p>
              <span className="inline-block text-[10px] font-extrabold uppercase text-slate-600">
                2nd · Silver
              </span>
            </div>
          )}

          {/* 1st Place - Gold (Elevated) */}
          {first && (
            <div className="rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-amber-50 to-amber-100 p-3.5 text-center space-y-1.5 shadow-sm -mt-3">
              <span className="text-2xl block">🥇</span>
              <div className="h-14 w-14 rounded-full bg-white border-4 border-amber-400 mx-auto flex items-center justify-center overflow-hidden shadow-sm">
                <Image
                  src={first.userImageSrc}
                  alt={first.userName}
                  width={44}
                  height={44}
                  className="object-contain"
                />
              </div>
              <p className="font-extrabold text-sm text-neutral-900 truncate">
                {first.userName}
              </p>
              <p className="text-xs font-extrabold text-amber-800">
                {first.dailyPoints} XP
              </p>
              <span className="inline-block text-[10px] font-extrabold uppercase text-amber-700">
                1st · Gold
              </span>
            </div>
          )}

          {/* 3rd Place - Bronze */}
          {third && (
            <div className="rounded-2xl border-2 border-orange-300 bg-gradient-to-b from-orange-50 to-amber-50 p-3 text-center space-y-1.5">
              <span className="text-xl block">🥉</span>
              <div className="h-11 w-11 rounded-full bg-white border-2 border-orange-400 mx-auto flex items-center justify-center overflow-hidden">
                <Image
                  src={third.userImageSrc}
                  alt={third.userName}
                  width={36}
                  height={36}
                  className="object-contain"
                />
              </div>
              <p className="font-extrabold text-xs text-neutral-800 truncate">
                {third.userName}
              </p>
              <p className="text-[11px] font-extrabold text-orange-800">
                {third.dailyPoints} XP
              </p>
              <span className="inline-block text-[10px] font-extrabold uppercase text-orange-700">
                3rd · Bronze
              </span>
            </div>
          )}
        </div>

        {/* Chase motivation bar */}
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-sky-900 flex items-center gap-x-2">
          <Sparkles className="h-4 w-4 text-sky-500 shrink-0" />
          <span>{snapshot.chaseMessage}</span>
        </div>
      </div>

      {/* VIEW TABS */}
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: "today", label: "Today's Race", Icon: Zap },
            { id: "weekly", label: "Weekly Medals", Icon: Crown },
            { id: "alltime", label: "All-Time XP", Icon: Medal },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "py-2.5 px-3 rounded-2xl border-2 border-b-4 text-xs font-extrabold uppercase tracking-wide flex items-center justify-center gap-x-1.5 transition active:border-b-2",
              tab === id
                ? "border-sky-400 bg-sky-50 text-sky-700"
                : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: TODAY'S RACE */}
      {tab === "today" && (
        <div className="space-y-2">
          {dailyStandings.map((entry) => (
            <div
              key={entry.userId}
              className={cn(
                "flex items-center w-full p-3 px-4 rounded-2xl border-2 transition gap-x-3",
                entry.isCurrentUser
                  ? "bg-green-50 border-green-400 shadow-sm"
                  : entry.medal === "gold"
                    ? "bg-amber-50/60 border-amber-200"
                    : entry.medal === "silver"
                      ? "bg-slate-50 border-slate-200"
                      : entry.medal === "bronze"
                        ? "bg-orange-50/50 border-orange-200"
                        : "bg-white border-slate-100"
              )}
            >
              <div className="w-20 shrink-0 flex justify-center">
                <MedalBadge medal={entry.medal} rank={entry.rank} />
              </div>

              <div className="h-11 w-11 rounded-full bg-green-100 border flex items-center justify-center overflow-hidden shrink-0">
                <Image
                  src={entry.userImageSrc}
                  alt={entry.userName}
                  width={36}
                  height={36}
                  className="object-contain"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-x-2">
                  <p className="font-extrabold text-sm text-neutral-800 truncate">
                    {entry.userName}
                  </p>
                  {entry.isCurrentUser && (
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-green-500 text-white">
                      You
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-x-2 text-xs text-slate-500 mt-0.5 flex-wrap">
                  <Image
                    src={entry.courseFlag}
                    alt={entry.courseTitle}
                    width={16}
                    height={12}
                    className="rounded-[2px] border"
                  />
                  <span>{entry.statusTag}</span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="font-extrabold text-sm text-neutral-800">
                  {entry.dailyPoints} XP
                </p>
                <p className="text-[11px] font-bold text-slate-400">today</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: WEEKLY MEDALS & DAY-BY-DAY WINNERS */}
      {tab === "weekly" && (
        <div className="space-y-4">
          {/* Day-by-Day Gold Winners Strip */}
          <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              This Week&apos;s Daily Gold Winners
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {snapshot.dayByDayWinners.map((d) => (
                <div
                  key={d.dateKey}
                  className={cn(
                    "rounded-xl border-2 p-2.5 text-center",
                    d.isToday
                      ? "border-amber-300 bg-amber-50/70"
                      : "border-slate-100 bg-slate-50/70"
                  )}
                >
                  <p className="text-[10px] font-extrabold uppercase text-slate-400">
                    {d.dayLabel} {d.isToday ? "· Live" : ""}
                  </p>
                  <p className="text-xs font-extrabold text-neutral-800 truncate mt-0.5">
                    🥇 {d.goldIsCurrentUser ? "You" : d.goldUserName.split(" ")[0]}
                  </p>
                  <p className="text-[10px] font-bold text-amber-700">
                    {d.goldXp} XP
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Medal Standings */}
          <div className="space-y-2">
            {weeklyStandings.map((entry) => (
              <div
                key={entry.userId}
                className={cn(
                  "flex items-center w-full p-3 px-4 rounded-2xl border-2 gap-x-3",
                  entry.isChampionOfTheWeek
                    ? "bg-amber-50 border-amber-300 shadow-sm"
                    : entry.isCurrentUser
                      ? "bg-green-50 border-green-400"
                      : "bg-white border-slate-100"
                )}
              >
                <div className="w-8 text-center font-extrabold text-sm shrink-0">
                  {entry.isChampionOfTheWeek ? "👑" : `#${entry.rank}`}
                </div>
                <div className="h-10 w-10 rounded-full bg-green-100 border flex items-center justify-center overflow-hidden shrink-0">
                  <Image
                    src={entry.userImageSrc}
                    alt={entry.userName}
                    width={32}
                    height={32}
                    className="object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-x-1.5">
                    <p className="font-extrabold text-sm text-neutral-800 truncate">
                      {entry.userName}
                    </p>
                    {entry.isCurrentUser && (
                      <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-green-500 text-white">
                        You
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-bold text-slate-400">
                    {entry.weeklyPoints} XP this week
                  </p>
                </div>
                <div className="flex items-center gap-x-1.5 shrink-0 text-xs font-extrabold">
                  <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800">
                    🥇{entry.golds}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                    🥈{entry.silvers}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-orange-100 text-orange-800">
                    🥉{entry.bronzes}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ALL-TIME XP */}
      {tab === "alltime" && (
        <div className="space-y-2">
          {allTimeStandings.map((entry) => (
            <div
              key={entry.userId}
              className={cn(
                "flex items-center w-full p-3 px-4 rounded-2xl border-2 gap-x-3",
                entry.isCurrentUser
                  ? "bg-green-50 border-green-400"
                  : "bg-white border-slate-100"
              )}
            >
              <div className="w-20 shrink-0 flex justify-center">
                <MedalBadge medal={entry.medal} rank={entry.rank} />
              </div>
              <div className="h-10 w-10 rounded-full bg-green-100 border flex items-center justify-center overflow-hidden shrink-0">
                <Image
                  src={entry.userImageSrc}
                  alt={entry.userName}
                  width={32}
                  height={32}
                  className="object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-x-2">
                  <p className="font-extrabold text-sm text-neutral-800 truncate">
                    {entry.userName}
                  </p>
                  {entry.isCurrentUser && (
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-green-500 text-white">
                      You
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-x-1.5 text-xs text-slate-500">
                  <Image
                    src={entry.courseFlag}
                    alt={entry.courseTitle}
                    width={15}
                    height={11}
                    className="rounded-[2px] border"
                  />
                  <span>{entry.courseTitle}</span>
                  <span>·</span>
                  <span className="inline-flex items-center text-amber-600 font-bold">
                    <Flame className="h-3 w-3 fill-amber-500 text-amber-500 mr-0.5" />
                    {entry.streak}d
                  </span>
                </div>
              </div>
              <p className="font-extrabold text-neutral-800 text-sm shrink-0">
                {entry.totalPoints} XP
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
