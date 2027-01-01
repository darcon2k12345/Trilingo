import { Lesson, VocabEntry } from "@/lib/curriculum";

import { UnitBanner } from "./unit-banner";
import { LessonButton } from "./lesson-button";

type Props = {
  id: number;
  order: number;
  title: string;
  description: string;
  accentColor: string;
  cefrLevel: string;
  cefrOutcome: string;
  grammarTip: string;
  vocab: VocabEntry[];
  courseTitle: string;
  courseCode: "es" | "jp" | "cn" | "ru";
  courseLocale: string;
  lessons: (Lesson & {
    completed: boolean;
    aced: boolean;
  })[];
  activeLesson:
    | (Lesson & {
        unit: { id: number; title: string };
      })
    | undefined;
  activeLessonPercentage: number;
  aceMode?: boolean;
};

export const Unit = ({
  id,
  title,
  description,
  accentColor,
  cefrLevel,
  cefrOutcome,
  grammarTip,
  vocab,
  courseTitle,
  courseCode,
  courseLocale,
  lessons,
  activeLesson,
  activeLessonPercentage,
  aceMode = false,
}: Props) => {
  const unitCompleted =
    lessons.length > 0 && lessons.every((lesson) => lesson.completed);

  return (
    <>
      <UnitBanner
        unitId={id}
        title={title}
        description={description}
        accentColor={accentColor}
        cefrLevel={cefrLevel}
        cefrOutcome={cefrOutcome}
        grammarTip={grammarTip}
        vocab={vocab}
        courseTitle={courseTitle}
        courseCode={courseCode}
        courseLocale={courseLocale}
        unitCompleted={unitCompleted}
      />
      <div className="flex items-center flex-col relative pb-4">
        {lessons.map((lesson, index) => {
          const isCurrent = lesson.id === activeLesson?.id;
          const isLocked = !lesson.completed && !isCurrent;

          return (
            <LessonButton
              key={lesson.id}
              id={lesson.id}
              title={lesson.title}
              index={index}
              totalCount={lessons.length - 1}
              current={isCurrent}
              locked={isLocked}
              aced={lesson.aced}
              aceMode={aceMode}
              percentage={activeLessonPercentage}
            />
          );
        })}
      </div>
    </>
  );
};
