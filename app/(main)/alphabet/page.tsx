import { getCourses, getUserProgress } from "@/db/queries";
import { FeedWrapper } from "@/components/feed-wrapper";
import { StickyWrapper } from "@/components/sticky-wrapper";
import { UserProgress } from "@/components/user-progress";
import { Quests } from "@/components/quests";

import { AlphabetClient } from "./alphabet-client";

export const dynamic = "force-dynamic";

const AlphabetPage = async () => {
  const [courses, userProgress] = await Promise.all([
    getCourses(),
    getUserProgress(),
  ]);

  const activeCourse = userProgress.activeCourse ?? courses[0];

  return (
    <div className="flex flex-row-reverse gap-[48px] px-6">
      <StickyWrapper>
        <UserProgress
          activeCourse={activeCourse}
          hearts={userProgress.hearts}
          points={userProgress.points}
          streak={userProgress.streak}
          hasActiveSubscription={userProgress.isPro}
        />
        <Quests points={userProgress.points} />
      </StickyWrapper>
      <FeedWrapper>
        <AlphabetClient courses={courses} initialCourseId={activeCourse.id} />
      </FeedWrapper>
    </div>
  );
};

export default AlphabetPage;
