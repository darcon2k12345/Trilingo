import { redirect } from "next/navigation";

import { getLesson, getUserProgress, getUserSubscription } from "@/db/queries";
import { buildAceLessonChallenges } from "@/lib/curriculum";

import { Quiz } from "../quiz";

export const dynamic = "force-dynamic";

type Props = {
  params: {
    lessonId: string;
  };
  searchParams?: {
    mode?: string;
  };
};

const LessonIdPage = async ({ params, searchParams }: Props) => {
  const lessonId = Number(params.lessonId);
  const isAceMode = searchParams?.mode === "ace";

  const [lesson, userProgress, userSubscription] = await Promise.all([
    getLesson(lessonId),
    getUserProgress(),
    getUserSubscription(),
  ]);

  if (!lesson || !userProgress) {
    redirect("/learn");
  }

  const aceChallenges = isAceMode
    ? buildAceLessonChallenges(lesson, lesson.unit).map((ch) => ({
        ...ch,
        completed: false,
      }))
    : lesson.challenges;

  const initialPercentage = isAceMode
    ? 0
    : (lesson.challenges.filter((challenge) => challenge.completed).length /
        lesson.challenges.length) *
      100;

  return (
    <Quiz
      mode={isAceMode ? "ace" : "standard"}
      initialLessonId={lesson.id}
      initialLessonChallenges={aceChallenges}
      initialHearts={userProgress.hearts}
      initialPercentage={initialPercentage}
      userSubscription={userSubscription}
      courseLocale={lesson.course.locale}
      courseCode={lesson.course.code}
      lessonTitle={lesson.title}
    />
  );
};

export default LessonIdPage;
