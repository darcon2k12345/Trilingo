import Link from "next/link";
import Image from "next/image";

import { MobileSidebar } from "./mobile-sidebar";

export const MobileHeader = () => {
  return (
    <nav className="lg:hidden px-4 h-[52px] flex items-center justify-between bg-green-500 border-b border-green-600 fixed top-0 w-full z-50">
      <MobileSidebar />
      <Link href="/learn" className="flex items-center gap-x-2">
        <Image src="/mascot.svg" height={28} width={28} alt="Trilingo" />
        <span className="text-lg font-extrabold text-white tracking-wide">
          Trilingo
        </span>
      </Link>
      <div className="w-6" />
    </nav>
  );
};
