"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  BookText,
  Languages,
  ShoppingBag,
  Target,
  Trophy,
} from "lucide-react";

import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/learn", label: "Learn", Icon: BookOpen },
  { href: "/stories", label: "Stories", Icon: BookText },
  { href: "/alphabet", label: "Alphabet", Icon: Languages },
  { href: "/leaderboard", label: "Ranks", Icon: Trophy },
  { href: "/quests", label: "Quests", Icon: Target },
  { href: "/shop", label: "Shop", Icon: ShoppingBag },
];

export const MobileBottomNav = () => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Bottom navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-slate-200 px-1.5 py-1.5"
    >
      <div className="grid grid-cols-6 gap-1 max-w-lg mx-auto">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center justify-center py-1.5 rounded-xl transition border-2",
                active
                  ? "bg-sky-50 text-sky-600 border-sky-200"
                  : "text-slate-500 border-transparent hover:bg-slate-50"
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="text-[10px] font-extrabold uppercase mt-0.5">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
