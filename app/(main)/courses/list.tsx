"use client";

import { toast } from "sonner";
import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { Course } from "@/lib/curriculum";
import { upsertUserProgress } from "@/actions/user-progress";

import { Card } from "./card";

type Props = {
  courses: Course[];
  activeCourseId?: number | null;
  stats: Record<
    number,
    {
      completedLessons: number;
      totalLessons: number;
      currentLevel: string;
      maxLevel: string;
    }
  >;
};

export const List = ({ courses, activeCourseId, stats }: Props) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const onClick = (id: number) => {
    if (pending) return;

    if (id === activeCourseId) {
      return router.push("/learn");
    }

    startTransition(() => {
      upsertUserProgress(id).catch(() =>
        toast.error("Something went wrong switching courses.")
      );
    });
  };

  return (
    <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
      {courses.map((course) => {
        const courseStat = stats[course.id] ?? {
          completedLessons: 0,
          totalLessons: 12,
          currentLevel: "Pre-A1",
          maxLevel: "A2",
        };
        return (
          <Card
            key={course.id}
            id={course.id}
            title={course.title}
            nativeTitle={course.nativeTitle}
            tagline={course.tagline}
            scriptLabel={course.scriptLabel}
            imageSrc={course.imageSrc}
            completedLessons={courseStat.completedLessons}
            totalLessons={courseStat.totalLessons}
            currentLevel={courseStat.currentLevel}
            maxLevel={courseStat.maxLevel}
            onClick={onClick}
            disabled={pending}
            active={course.id === activeCourseId}
          />
        );
      })}
    </div>
  );
};
