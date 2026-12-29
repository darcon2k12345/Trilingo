import Link from "next/link";
import Image from "next/image";
import { Flame, InfinityIcon } from "lucide-react";

import { Course } from "@/lib/curriculum";
import { Button } from "@/components/ui/button";

type Props = {
  activeCourse: Course;
  hearts: number;
  points: number;
  streak?: number;
  hasActiveSubscription: boolean;
};

export const UserProgress = ({
  activeCourse,
  points,
  hearts,
  streak = 1,
  hasActiveSubscription,
}: Props) => {
  return (
    <div className="flex items-center justify-between gap-x-1 w-full">
      <Link href="/courses" title={`Active course: ${activeCourse.title}`}>
        <Button variant="ghost" className="px-2">
          <Image
            src={activeCourse.imageSrc}
            alt={activeCourse.title}
            className="rounded-md border"
            width={32}
            height={24}
          />
        </Button>
      </Link>
      <Link href="/quests" title="Daily streak">
        <Button variant="ghost" className="text-amber-500 px-2 font-extrabold">
          <Flame className="h-5 w-5 fill-amber-500 text-amber-500 mr-1" />
          {streak}
        </Button>
      </Link>
      <Link href="/shop" title="Total XP">
        <Button variant="ghost" className="text-orange-500 px-2 font-extrabold">
          <Image
            src="/points.svg"
            height={24}
            width={24}
            alt="Points"
            className="mr-1.5"
          />
          {points}
        </Button>
      </Link>
      <Link href="/shop" title="Hearts">
        <Button variant="ghost" className="text-rose-500 px-2 font-extrabold">
          <Image
            src="/heart.svg"
            height={22}
            width={22}
            alt="Hearts"
            className="mr-1.5"
          />
          {hasActiveSubscription ? (
            <InfinityIcon className="h-4 w-4 stroke-[3]" />
          ) : (
            hearts
          )}
        </Button>
      </Link>
    </div>
  );
};
