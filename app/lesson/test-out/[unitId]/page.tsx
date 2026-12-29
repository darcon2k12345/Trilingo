import { redirect } from "next/navigation";

import { getUserProgress, getUserSubscription } from "@/db/queries";
import { buildHardTestOutChallenges, findUnitById } from "@/lib/curriculum";

import { Quiz } from "../../quiz";

export const dynamic = "force-dynamic";

type Props = {
  params: {
    unitId: string;
  };
};

const UnitTestOutPage = async ({ params }: Props) => {
  const unitId = Number(params.unitId);
  const found = findUnitById(unitId);

  if (!found) {
    redirect("/learn");
  }

  const [userProgress, userSubscription] = await Promise.all([
    getUserProgress(),
    getUserSubscription(),
  ]);

  if (!userProgress) {
    redirect("/learn");
  }

  const hardChallenges = buildHardTestOutChallenges(found.unit).map((ch) => ({
    ...ch,
    completed: false,
  }));

  if (hardChallenges.length === 0) {
    redirect("/learn");
  }

  const finalLesson = found.unit.lessons[found.unit.lessons.length - 1];

  return (
    <Quiz
      mode="hard-test-out"
      unitId={found.unit.id}
      unitTitle={found.unit.title}
      initialLessonId={finalLesson.id}
      initialLessonChallenges={hardChallenges}
      initialHearts={userProgress.hearts}
      initialPercentage={0}
      userSubscription={userSubscription}
      courseLocale={found.course.locale}
      courseCode={found.course.code}
      lessonTitle={`${found.unit.title}: ${finalLesson.title}`}
    />
  );
};

export default UnitTestOutPage;
