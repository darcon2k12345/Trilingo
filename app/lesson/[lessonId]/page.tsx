import { redirect } from "next/navigation";

import { getLesson, getUserProgress, getUserSubscription } from "@/db/queries";

import { Quiz } from "../quiz";

export const dynamic = "force-dynamic";

type Props = {
  params: {
    lessonId: string;
  };
};

const LessonIdPage = async ({ params }: Props) => {
  const lessonId = Number(params.lessonId);
  const [lesson, userProgress, userSubscription] = await Promise.all([
    getLesson(lessonId),
    getUserProgress(),
    getUserSubscription(),
  ]);

  if (!lesson || !userProgress) {
    redirect("/learn");
  }

  const initialPercentage =
    (lesson.challenges.filter((challenge) => challenge.completed).length /
      lesson.challenges.length) *
    100;

  return (
    <Quiz
      initialLessonId={lesson.id}
      initialLessonChallenges={lesson.challenges}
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
