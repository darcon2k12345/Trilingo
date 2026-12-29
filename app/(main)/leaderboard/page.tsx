import Image from "next/image";
import { redirect } from "next/navigation";
import { Flame, Trophy } from "lucide-react";

import { FeedWrapper } from "@/components/feed-wrapper";
import { UserProgress } from "@/components/user-progress";
import { StickyWrapper } from "@/components/sticky-wrapper";
import {
  getTopTenUsers,
  getUserProgress,
  getUserSubscription,
} from "@/db/queries";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Promo } from "@/components/promo";
import { Quests } from "@/components/quests";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const LeaderboardPage = async () => {
  const [userProgress, userSubscription, leaderboard] = await Promise.all([
    getUserProgress(),
    getUserSubscription(),
    getTopTenUsers(),
  ]);

  if (!userProgress || !userProgress.activeCourse) {
    redirect("/courses");
  }

  const isPro = !!userSubscription?.isActive;

  return (
    <div className="flex flex-row-reverse gap-[48px] px-6">
      <StickyWrapper>
        <UserProgress
          activeCourse={userProgress.activeCourse}
          hearts={userProgress.hearts}
          points={userProgress.points}
          streak={userProgress.streak}
          hasActiveSubscription={isPro}
        />
        {!isPro && <Promo />}
        <Quests points={userProgress.points} />
      </StickyWrapper>
      <FeedWrapper>
        <div className="w-full flex flex-col items-center">
          <Image
            src="/leaderboard.svg"
            alt="Leaderboard"
            height={90}
            width={90}
          />
          <h1 className="text-center font-extrabold text-neutral-800 text-2xl my-4">
            Leaderboard
          </h1>
          <p className="text-muted-foreground text-center text-base mb-6">
            See where you stand among fellow Spanish, Japanese, Chinese &amp; Russian learners.
          </p>
          <Separator className="mb-4 h-0.5 rounded-full" />
          <div className="w-full space-y-1.5">
            {leaderboard.map((entry, index) => (
              <div
                key={entry.userId}
                className={cn(
                  "flex items-center w-full p-3 px-4 rounded-xl transition",
                  entry.isCurrentUser
                    ? "bg-green-50 border-2 border-green-300"
                    : "hover:bg-slate-100/70"
                )}
              >
                <div className="w-8 font-extrabold text-center mr-2">
                  {index === 0 ? (
                    <Trophy className="h-5 w-5 text-amber-500 mx-auto" />
                  ) : index === 1 ? (
                    <Trophy className="h-5 w-5 text-slate-400 mx-auto" />
                  ) : index === 2 ? (
                    <Trophy className="h-5 w-5 text-amber-700 mx-auto" />
                  ) : (
                    <span className="text-lime-700">{index + 1}</span>
                  )}
                </div>
                <Avatar className="border bg-green-500 h-11 w-11 ml-2 mr-4">
                  <AvatarImage
                    className="object-cover"
                    src={entry.userImageSrc}
                  />
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-x-2">
                    <p className="font-bold text-neutral-800 truncate">
                      {entry.userName}
                    </p>
                    {entry.isCurrentUser && (
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-green-500 text-white">
                        You
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-x-2 text-xs text-slate-500 mt-0.5">
                    <Image
                      src={entry.courseFlag}
                      alt={entry.courseTitle}
                      width={16}
                      height={12}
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
                <p className="font-extrabold text-neutral-700 text-sm">
                  {entry.points} XP
                </p>
              </div>
            ))}
          </div>
        </div>
      </FeedWrapper>
    </div>
  );
};

export default LeaderboardPage;
