"use client";

import Image from "next/image";
import Link from "next/link";
import { useTransition } from "react";
import { Sparkles, Volume2, BookOpen, Flame } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuthModal } from "@/store/use-auth-modal";
import { quickStartCourse } from "@/actions/auth";

const HERO_LANGUAGES = [
  { id: 1, title: "Venezuelan", native: "Español (VE)", flag: "/ve.svg" },
  { id: 2, title: "Japanese", native: "日本語", flag: "/jp.svg" },
  { id: 3, title: "Chinese", native: "中文", flag: "/cn.svg" },
  { id: 4, title: "Russian", native: "Русский", flag: "/ru.svg" },
];

export default function Home() {
  const { open } = useAuthModal();
  const [pending, startTransition] = useTransition();

  const onSelectLanguage = (courseId: number) => {
    startTransition(() => {
      quickStartCourse(courseId);
    });
  };

  return (
    <div className="max-w-[1024px] mx-auto flex-1 w-full flex flex-col lg:flex-row items-center justify-center px-6 py-10 gap-10">
      <div className="relative w-[220px] h-[220px] lg:w-[380px] lg:h-[380px] shrink-0">
        <Image src="/hero.svg" fill alt="Trilingo learning illustration" priority />
      </div>

      <div className="flex flex-col items-center lg:items-start gap-y-6 max-w-[500px]">
        <h1 className="text-2xl lg:text-4xl font-extrabold text-neutral-800 text-center lg:text-left leading-tight">
          Learn Venezuelan Spanish, Japanese, Chinese &amp; Russian — the fun way.
        </h1>

        <p className="text-slate-600 text-base lg:text-lg text-center lg:text-left">
          Bite-sized interactive lessons with spoken pronunciation, romaji &amp; pinyin reading aids, sentence building, and daily streaks.
        </p>

        <div className="grid grid-cols-3 gap-3 w-full text-xs font-bold text-slate-600">
          <div className="flex items-center gap-x-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Volume2 className="h-4 w-4 text-sky-500 shrink-0" />
            <span>Audio + slow</span>
          </div>
          <div className="flex items-center gap-x-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <BookOpen className="h-4 w-4 text-green-500 shrink-0" />
            <span>Guidebooks</span>
          </div>
          <div className="flex items-center gap-x-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Flame className="h-4 w-4 text-amber-500 shrink-0" />
            <span>Streaks &amp; XP</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
          <Button
            size="lg"
            variant="secondary"
            className="w-full sm:flex-1"
            onClick={() => open(1)}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Get Started Free
          </Button>
          <Button
            size="lg"
            variant="primaryOutline"
            className="w-full sm:w-auto border-2 border-slate-200"
            asChild
          >
            <Link href="/courses">Browse Courses</Link>
          </Button>
        </div>

        <div className="w-full pt-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2.5 text-center lg:text-left">
            Or jump straight into a language
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {HERO_LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                type="button"
                disabled={pending}
                onClick={() => onSelectLanguage(lang.id)}
                className="flex flex-col items-center gap-y-1 p-2.5 rounded-xl border-2 border-b-4 border-slate-200 bg-white hover:bg-slate-50 active:border-b-2 transition cursor-pointer"
              >
                <Image
                  src={lang.flag}
                  alt={lang.title}
                  width={32}
                  height={24}
                  className="rounded-sm border"
                />
                <span className="text-xs font-extrabold text-neutral-800">
                  {lang.title}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  {lang.native}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
