import Link from "next/link";
import Image from "next/image";

import { cn } from "@/lib/utils";
import { getUserProgress } from "@/db/queries";

import { SidebarItem } from "./sidebar-item";
import { ProfileButton } from "./profile-button";

type Props = {
  className?: string;
};

export const Sidebar = async ({ className }: Props) => {
  const userProgress = await getUserProgress();

  return (
    <div
      className={cn(
        "flex h-full lg:w-[256px] lg:fixed left-0 top-0 px-4 border-r-2 flex-col bg-white",
        className
      )}
    >
      <div className="pt-8 pl-4 pr-2 pb-7 flex items-center justify-between gap-x-2">
        <Link href="/learn" className="flex items-center gap-x-3">
          <Image src="/mascot.svg" height={40} width={40} alt="Trilingo Mascot" />
          <h1 className="text-2xl font-extrabold text-green-600 tracking-wide">
            Trilingo
          </h1>
        </Link>
        <Link
          href="/courses"
          title={`Switch language (${userProgress.activeCourse?.title || "Courses"})`}
          aria-label="Switch language"
          className="p-1.5 rounded-xl border-2 border-slate-200 hover:bg-slate-50 transition shrink-0"
        >
          <Image
            src={userProgress.activeCourse?.imageSrc || "/ve.svg"}
            height={18}
            width={24}
            alt={userProgress.activeCourse?.title || "Language"}
            className="rounded-[2px] border object-cover"
          />
        </Link>
      </div>
      <div className="flex flex-col gap-y-2 flex-1">
        <SidebarItem label="Learn" href="/learn" iconSrc="/learn.svg" />
        <SidebarItem label="Stories" href="/stories" iconSrc="/quests.svg" />
        <SidebarItem label="Alphabet" href="/alphabet" iconSrc="/learn.svg" />
        <SidebarItem
          label="Leaderboard"
          href="/leaderboard"
          iconSrc="/leaderboard.svg"
        />
        <SidebarItem label="Quests" href="/quests" iconSrc="/quests.svg" />
        <SidebarItem label="Shop" href="/shop" iconSrc="/shop.svg" />
      </div>
      <div className="py-4">
        <ProfileButton
          userName={userProgress.userName}
          userImageSrc={userProgress.userImageSrc}
          points={userProgress.points}
        />
      </div>
    </div>
  );
};
