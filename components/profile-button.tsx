"use client";

import Image from "next/image";
import { UserCog } from "lucide-react";

import { useAuthModal } from "@/store/use-auth-modal";

type Props = {
  userName?: string;
  userImageSrc?: string;
  points?: number;
  compact?: boolean;
};

export const ProfileButton = ({
  userName = "Learner",
  userImageSrc = "/mascot.svg",
  points,
  compact = false,
}: Props) => {
  const { open } = useAuthModal();

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => open()}
        className="flex items-center gap-x-2 px-3 py-1.5 rounded-xl border-2 border-slate-200 hover:bg-slate-50 transition"
      >
        <Image
          src={userImageSrc}
          alt={userName}
          width={24}
          height={24}
          className="rounded-full"
        />
        <span className="text-sm font-bold text-neutral-700">{userName}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => open()}
      className="w-full flex items-center gap-x-3 p-3 rounded-xl border-2 border-slate-200 hover:bg-slate-50 transition text-left"
    >
      <div className="h-10 w-10 rounded-full bg-green-100 border border-green-300 flex items-center justify-center shrink-0 overflow-hidden">
        <Image src={userImageSrc} alt={userName} width={32} height={32} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-extrabold text-neutral-800 truncate">
          {userName}
        </p>
        <p className="text-xs font-semibold text-slate-500">
          {points !== undefined ? `${points} XP · Edit profile` : "Edit profile"}
        </p>
      </div>
      <UserCog className="h-4 w-4 text-slate-400 shrink-0" />
    </button>
  );
};
