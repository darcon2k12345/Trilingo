import {
  getCourseCompletionStats,
  getCourses,
  getUserProgress,
} from "@/db/queries";

import { List } from "./list";

export const dynamic = "force-dynamic";

const CoursesPage = async () => {
  const [courses, userProgress, stats] = await Promise.all([
    getCourses(),
    getUserProgress(),
    getCourseCompletionStats(),
  ]);

  return (
    <div className="h-full max-w-[960px] px-4 py-6 mx-auto">
      <div className="space-y-1.5">
        <h1 className="text-2xl lg:text-3xl font-extrabold text-neutral-800">
          Language Courses
        </h1>
        <p className="text-slate-500 text-sm lg:text-base">
          Choose a language to learn — switch anytime and keep your progress across all four.
        </p>
      </div>
      <List
        courses={courses}
        activeCourseId={userProgress?.activeCourseId}
        stats={stats}
      />
    </div>
  );
};

export default CoursesPage;
