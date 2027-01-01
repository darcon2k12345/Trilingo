import { redirect } from "next/navigation";

import { FeedWrapper } from "@/components/feed-wrapper";
import { UserProgress } from "@/components/user-progress";
import { StickyWrapper } from "@/components/sticky-wrapper";
import {
  getLeaderboardLearnerInput,
  getUserProgress,
  getUserSubscription,
} from "@/db/queries";
import { Promo } from "@/components/promo";
import { Quests } from "@/components/quests";
import { buildCompetitiveLeaderboard } from "@/lib/leaderboard";

import { LeaderboardClient } from "./leaderboard-client";

export const dynamic = "force-dynamic";

const LeaderboardPage = async () => {
  const [userProgress, userSubscription, learnerInput] = await Promise.all([
    getUserProgress(),
    getUserSubscription(),
    getLeaderboardLearnerInput(),
  ]);

  if (!userProgress || !userProgress.activeCourse) {
    redirect("/courses");
  }

  const isPro = !!userSubscription?.isActive;
  const snapshot = buildCompetitiveLeaderboard(learnerInput);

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
        <LeaderboardClient snapshot={snapshot} />
      </FeedWrapper>
    </div>
  );
};

export default LeaderboardPage;
