import Image from "next/image";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

import { FeedWrapper } from "@/components/feed-wrapper";
import { UserProgress } from "@/components/user-progress";
import { StickyWrapper } from "@/components/sticky-wrapper";
import { getUserProgress, getUserSubscription } from "@/db/queries";
import { Progress } from "@/components/ui/progress";
import { Promo } from "@/components/promo";
import { quests } from "@/constants";

export const dynamic = "force-dynamic";

const QuestsPage = async () => {
  const [userProgress, userSubscription] = await Promise.all([
    getUserProgress(),
    getUserSubscription(),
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
      </StickyWrapper>
      <FeedWrapper>
        <div className="w-full flex flex-col items-center">
          <Image src="/quests.svg" alt="Quests" height={90} width={90} />
          <h1 className="text-center font-extrabold text-neutral-800 text-2xl my-4">
            Quests
          </h1>
          <p className="text-muted-foreground text-center text-base mb-6">
            Complete quests by earning XP in Spanish, Japanese, Chinese, or Russian lessons.
          </p>
          <ul className="w-full">
            {quests.map((quest) => {
              const progress = Math.min(
                100,
                Math.round((userProgress.points / quest.value) * 100)
              );
              const done = userProgress.points >= quest.value;

              return (
                <li
                  className="flex items-center w-full p-4 gap-x-4 border-t-2"
                  key={quest.title}
                >
                  <Image
                    src="/points.svg"
                    alt="Points"
                    width={52}
                    height={52}
                  />
                  <div className="flex flex-col gap-y-2 w-full">
                    <div className="flex items-center justify-between">
                      <p className="text-neutral-800 text-lg font-bold">
                        {quest.title}
                      </p>
                      {done ? (
                        <span className="inline-flex items-center gap-x-1 text-xs font-extrabold text-green-600 uppercase">
                          <CheckCircle2 className="h-4 w-4" />
                          Complete
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-slate-500">
                          {userProgress.points} / {quest.value} XP
                        </span>
                      )}
                    </div>
                    <Progress value={progress} className="h-3" />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </FeedWrapper>
    </div>
  );
};

export default QuestsPage;
