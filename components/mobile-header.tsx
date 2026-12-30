import Link from "next/link";
import Image from "next/image";

import { getUserProgress } from "@/db/queries";
import { MobileSidebar } from "./mobile-sidebar";

export const MobileHeader = async () => {
  const userProgress = await getUserProgress();
  const activeFlag = userProgress.activeCourse?.imageSrc || "/ve.svg";
  const activeTitle = userProgress.activeCourse?.title || "Switch language";

  return (
    <nav className="lg:hidden px-4 h-[52px] flex items-center justify-between bg-green-500 border-b border-green-600 fixed top-0 w-full z-50">
      <MobileSidebar />
      <Link href="/learn" className="flex items-center gap-x-2">
        <Image src="/mascot.svg" height={28} width={28} alt="Trilingo" />
        <span className="text-lg font-extrabold text-white tracking-wide">
          Trilingo
        </span>
      </Link>
      <Link
        href="/courses"
        title={`Switch language (${activeTitle})`}
        aria-label="Switch language"
        className="flex items-center justify-center rounded-lg bg-white/15 hover:bg-white/25 p-1 transition"
      >
        <Image
          src={activeFlag}
          height={20}
          width={28}
          alt={activeTitle}
          className="rounded-sm border border-white/40 object-cover"
        />
      </Link>
    </nav>
  );
};
