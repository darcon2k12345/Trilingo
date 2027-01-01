import Link from "next/link";
import Image from "next/image";

import { quests } from "@/constants";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

type Props = {
  points: number;
};

export const Quests = ({ points }: Props) => {
  return (
    <div className="border-2 rounded-2xl p-4 space-y-4 bg-white">
      <div className="flex items-center justify-between w-full">
        <h3 className="font-extrabold text-lg text-neutral-800">Quests</h3>
        <Link href="/quests">
          <Button size="sm" variant="primaryOutline">
            View all
          </Button>
        </Link>
      </div>
      <ul className="w-full space-y-4">
        {quests.slice(0, 4).map((quest) => {
          const progress = Math.min(100, Math.round((points / quest.value) * 100));

          return (
            <li
              className="flex items-center w-full gap-x-3"
              key={quest.title}
            >
              <Image src="/points.svg" alt="Points" width={36} height={36} />
              <div className="flex flex-col gap-y-1.5 w-full">
                <div className="flex items-center justify-between">
                  <p className="text-neutral-700 text-sm font-bold">
                    {quest.title}
                  </p>
                  <span className="text-xs font-bold text-slate-400">
                    {Math.min(points, quest.value)}/{quest.value}
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
