import { redirect } from "next/navigation";

import { FeedWrapper } from "@/components/feed-wrapper";
import { StickyWrapper } from "@/components/sticky-wrapper";
import { UserProgress } from "@/components/user-progress";
import { Promo } from "@/components/promo";
import { Quests } from "@/components/quests";
import { getCourses, getUserProgress, getUserSubscription } from "@/db/queries";

import { StoriesClient } from "./stories-client";

export const dynamic = "force-dynamic";

const StoriesPage = async () => {
  const [userProgress, userSubscription, courses] = await Promise.all([
    getUserProgress(),
    getUserSubscription(),
    getCourses(),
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
        <StoriesClient
          courses={courses}
          initialCourseId={userProgress.activeCourse.id}
        />
      </FeedWrapper>
    </div>
  );
};

export default StoriesPage;
