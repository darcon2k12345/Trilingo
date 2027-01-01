import React, { useMemo, useState } from "react";
import { Clock, Crown, Flame, Medal, Sparkles, Trophy, Zap } from "lucide-react";

import {
  buildCompetitiveLeaderboard,
  MedalTier,
} from "../../lib/leaderboard";
import { assetPath, MobileUserState } from "./storage";

interface Props {
  userState: MobileUserState;
}

type BoardTab = "today" | "weekly" | "alltime";

function MedalPill({ medal, rank }: { medal: MedalTier; rank: number }) {
  if (medal === "gold") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-extrabold">
        🥇 Gold
      </span>
    );
  }
  if (medal === "silver") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 border border-slate-300 text-slate-700 text-[10px] font-extrabold">
        🥈 Silver
      </span>
    );
  }
  if (medal === "bronze") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-orange-100 border border-orange-300 text-orange-800 text-[10px] font-extrabold">
        🥉 Bronze
      </span>
    );
  }
  return <span className="text-xs font-extrabold text-slate-400">#{rank}</span>;
}

export function LeaderboardView({ userState }: Props) {
  const [tab, setTab] = useState<BoardTab>("today");

  const snapshot = useMemo(
    () =>
      buildCompetitiveLeaderboard({
        userId: "current-user",
        userName: userState.userName,
        userImageSrc: userState.userImageSrc,
        activeCourseId: userState.activeCourseId,
        points: userState.points,
        streak: userState.streak,
        dailyXpHistory: userState.dailyXpHistory,
      }),
    [userState]
  );

  const { championOfTheWeek, dailyStandings, weeklyStandings, allTimeStandings } =
    snapshot;
  const [first, second, third] = dailyStandings;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold text-neutral-800 flex items-center gap-x-1.5">
            <Trophy className="h-5 w-5 text-amber-500" />
            Daily &amp; Weekly League
          </h1>
          <p className="text-xs text-slate-500">
            Compete daily for Gold, Silver &amp; Bronze!
          </p>
        </div>
        <span className="shrink-0 inline-flex items-center gap-x-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-extrabold">
          <Clock className="h-3 w-3" />
          {snapshot.hoursLeftToday}h left
        </span>
      </div>

      {/* CHAMPION OF THE WEEK */}
      <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 p-4 space-y-2.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-x-1 px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold uppercase">
            <Crown className="h-3 w-3 fill-current" />
            Champion of the Week
          </span>
          <span className="text-[10px] font-extrabold text-amber-800">
            {snapshot.weekLabel}
          </span>
        </div>

        <div className="flex items-center gap-x-3">
          <div className="relative shrink-0">
            <div className="h-14 w-14 rounded-full bg-white border-4 border-amber-400 flex items-center justify-center overflow-hidden">
              <img
                src={assetPath(championOfTheWeek.userImageSrc)}
                alt={championOfTheWeek.userName}
                className="h-10 w-10 object-contain"
              />
            </div>
            <span className="absolute -top-2 -right-1 text-base">👑</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-x-1.5">
              <p className="font-extrabold text-base text-neutral-900 truncate">
                {championOfTheWeek.userName}
              </p>
              {championOfTheWeek.isCurrentUser && (
                <span className="px-1.5 py-0.5 rounded-full bg-green-500 text-white text-[9px] font-extrabold uppercase">
                  You!
                </span>
              )}
            </div>
            <p className="text-xs font-bold text-amber-900">
              Most Golds this week: 🥇 {championOfTheWeek.golds} ·{" "}
              {championOfTheWeek.weeklyPoints} XP
            </p>
            <div className="flex items-center gap-x-1.5 mt-1.5 text-[11px] font-extrabold">
              <span className="px-2 py-0.5 rounded-full bg-white border border-amber-300 text-amber-800">
                🥇 {championOfTheWeek.golds}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-slate-300 text-slate-700">
                🥈 {championOfTheWeek.silvers}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-orange-300 text-orange-800">
                🥉 {championOfTheWeek.bronzes}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* TODAY'S PODIUM */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase text-slate-500 flex items-center gap-x-1">
            <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-400" />
            Today&apos;s Podium
          </span>
          <span className="text-[11px] font-extrabold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
            You today: {snapshot.userDailyXp} XP
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 items-end pt-1">
          {second && (
            <div className="rounded-2xl border-2 border-slate-300 bg-slate-50 p-2.5 text-center space-y-1">
              <span className="text-lg block">🥈</span>
              <div className="h-9 w-9 rounded-full bg-white border-2 border-slate-400 mx-auto flex items-center justify-center overflow-hidden">
                <img
                  src={assetPath(second.userImageSrc)}
                  alt={second.userName}
                  className="h-7 w-7 object-contain"
                />
              </div>
              <p className="font-extrabold text-[11px] text-neutral-800 truncate">
                {second.userName.split(" ")[0]}
              </p>
              <p className="text-[10px] font-extrabold text-slate-600">
                {second.dailyPoints} XP
              </p>
            </div>
          )}

          {first && (
            <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-3 text-center space-y-1 -mt-2 shadow-sm">
              <span className="text-xl block">🥇</span>
              <div className="h-11 w-11 rounded-full bg-white border-4 border-amber-400 mx-auto flex items-center justify-center overflow-hidden">
                <img
                  src={assetPath(first.userImageSrc)}
                  alt={first.userName}
                  className="h-8 w-8 object-contain"
                />
              </div>
              <p className="font-extrabold text-xs text-neutral-900 truncate">
                {first.userName.split(" ")[0]}
              </p>
              <p className="text-[11px] font-extrabold text-amber-800">
                {first.dailyPoints} XP
              </p>
            </div>
          )}

          {third && (
            <div className="rounded-2xl border-2 border-orange-300 bg-orange-50/70 p-2.5 text-center space-y-1">
              <span className="text-lg block">🥉</span>
              <div className="h-9 w-9 rounded-full bg-white border-2 border-orange-400 mx-auto flex items-center justify-center overflow-hidden">
                <img
                  src={assetPath(third.userImageSrc)}
                  alt={third.userName}
                  className="h-7 w-7 object-contain"
                />
              </div>
              <p className="font-extrabold text-[11px] text-neutral-800 truncate">
                {third.userName.split(" ")[0]}
              </p>
              <p className="text-[10px] font-extrabold text-orange-800">
                {third.dailyPoints} XP
              </p>
            </div>
          )}
        </div>

        <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-xs font-bold text-sky-900 flex items-center gap-x-1.5">
          <Sparkles className="h-3.5 w-3.5 text-sky-500 shrink-0" />
          <span>{snapshot.chaseMessage}</span>
        </div>
      </div>

      {/* MODE TABS */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: "today", label: "Today", Icon: Zap },
            { id: "weekly", label: "Weekly", Icon: Crown },
            { id: "alltime", label: "All-Time", Icon: Medal },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`py-2 px-2 rounded-xl border-2 border-b-4 text-[11px] font-extrabold uppercase flex items-center justify-center gap-x-1 active:border-b-2 ${
              tab === id
                ? "border-sky-400 bg-sky-50 text-sky-700"
                : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === "today" && (
        <div className="space-y-2">
          {dailyStandings.map((entry) => (
            <div
              key={entry.userId}
              className={`flex items-center p-3 rounded-2xl border-2 gap-x-2.5 ${
                entry.isCurrentUser
                  ? "bg-green-50 border-green-400"
                  : entry.medal === "gold"
                    ? "bg-amber-50/60 border-amber-200"
                    : entry.medal === "silver"
                      ? "bg-slate-50 border-slate-200"
                      : entry.medal === "bronze"
                        ? "bg-orange-50/50 border-orange-200"
                        : "bg-white border-slate-100"
              }`}
            >
              <div className="w-16 shrink-0 flex justify-center">
                <MedalPill medal={entry.medal} rank={entry.rank} />
              </div>
              <div className="h-9 w-9 rounded-full bg-green-100 border flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src={assetPath(entry.userImageSrc)}
                  alt={entry.userName}
                  className="h-7 w-7 object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-x-1">
                  <p className="font-extrabold text-xs text-neutral-800 truncate">
                    {entry.userName}
                  </p>
                  {entry.isCurrentUser && (
                    <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-green-500 text-white">
                      You
                    </span>
                  )}
                </div>
                <p className="text-[10px] font-semibold text-slate-500 truncate">
                  {entry.statusTag}
                </p>
              </div>
              <span className="font-extrabold text-xs text-neutral-800 shrink-0">
                {entry.dailyPoints} XP
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === "weekly" && (
        <div className="space-y-3">
          <div className="rounded-2xl border-2 border-slate-200 bg-white p-3 space-y-2">
            <p className="text-[10px] font-extrabold uppercase text-slate-500">
              Daily Gold Winners This Week
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {snapshot.dayByDayWinners.map((d) => (
                <div
                  key={d.dateKey}
                  className={`rounded-xl border p-2 text-center ${
                    d.isToday
                      ? "border-amber-300 bg-amber-50"
                      : "border-slate-100 bg-slate-50"
                  }`}
                >
                  <p className="text-[9px] font-extrabold uppercase text-slate-400">
                    {d.dayLabel} {d.isToday ? "· Live" : ""}
                  </p>
                  <p className="text-[11px] font-extrabold text-neutral-800 truncate">
                    🥇 {d.goldIsCurrentUser ? "You" : d.goldUserName.split(" ")[0]}
                  </p>
                  <p className="text-[9px] font-bold text-amber-700">
                    {d.goldXp} XP
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {weeklyStandings.map((entry) => (
              <div
                key={entry.userId}
                className={`flex items-center p-3 rounded-2xl border-2 gap-x-2.5 ${
                  entry.isChampionOfTheWeek
                    ? "bg-amber-50 border-amber-300"
                    : entry.isCurrentUser
                      ? "bg-green-50 border-green-400"
                      : "bg-white border-slate-100"
                }`}
              >
                <div className="w-6 text-center font-extrabold text-xs shrink-0">
                  {entry.isChampionOfTheWeek ? "👑" : `#${entry.rank}`}
                </div>
                <div className="h-9 w-9 rounded-full bg-green-100 border flex items-center justify-center overflow-hidden shrink-0">
                  <img
                    src={assetPath(entry.userImageSrc)}
                    alt={entry.userName}
                    className="h-7 w-7 object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold text-xs text-neutral-800 truncate">
                    {entry.userName} {entry.isCurrentUser ? "(You)" : ""}
                  </p>
                  <p className="text-[10px] font-semibold text-slate-400">
                    {entry.weeklyPoints} XP
                  </p>
                </div>
                <div className="flex items-center gap-x-1 text-[10px] font-extrabold shrink-0">
                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                    🥇{entry.golds}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                    🥈{entry.silvers}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-800">
                    🥉{entry.bronzes}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "alltime" && (
        <div className="space-y-2">
          {allTimeStandings.map((entry) => (
            <div
              key={entry.userId}
              className={`flex items-center p-3 rounded-2xl border-2 gap-x-2.5 ${
                entry.isCurrentUser
                  ? "bg-green-50 border-green-400"
                  : "bg-white border-slate-100"
              }`}
            >
              <div className="w-16 shrink-0 flex justify-center">
                <MedalPill medal={entry.medal} rank={entry.rank} />
              </div>
              <div className="h-9 w-9 rounded-full bg-green-100 border flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src={assetPath(entry.userImageSrc)}
                  alt={entry.userName}
                  className="h-7 w-7 object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-extrabold text-xs text-neutral-800 truncate">
                  {entry.userName} {entry.isCurrentUser ? "(You)" : ""}
                </p>
                <div className="flex items-center gap-x-1 text-[10px] text-slate-500">
                  <img
                    src={assetPath(entry.courseFlag)}
                    alt={entry.courseTitle}
                    className="h-3 w-4 rounded-[2px] border"
                  />
                  <span className="truncate">{entry.courseTitle}</span>
                  <span>·</span>
                  <span className="text-amber-600 font-bold inline-flex items-center">
                    <Flame className="h-3 w-3 fill-amber-500 text-amber-500" />
                    {entry.streak}d
                  </span>
                </div>
              </div>
              <span className="font-extrabold text-xs text-neutral-800 shrink-0">
                {entry.totalPoints} XP
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
