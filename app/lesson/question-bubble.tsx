"use client";

import Image from "next/image";
import { Volume2, Turtle } from "lucide-react";

import { speakText } from "@/lib/speech";

type Props = {
  question: string;
  subtext?: string | null;
  speakContent?: string | null;
  audioSrc?: string | null;
  locale: string;
  showPronunciation: boolean;
};

export const QuestionBubble = ({
  question,
  subtext,
  speakContent,
  audioSrc,
  locale,
  showPronunciation,
}: Props) => {
  const textToSpeak = speakContent || question;

  return (
    <div className="flex items-center gap-x-4 mb-6">
      <Image
        src="/mascot.svg"
        alt="Trilingo Mascot"
        height={60}
        width={60}
        className="hidden lg:block shrink-0"
      />
      <Image
        src="/mascot.svg"
        alt="Trilingo Mascot"
        height={44}
        width={44}
        className="block lg:hidden shrink-0"
      />
      <div className="relative py-3 px-4 border-2 border-slate-200 bg-white rounded-2xl shadow-sm flex items-center gap-x-3">
        <div className="flex items-center gap-x-1.5 shrink-0">
          <button
            type="button"
            onClick={() => speakText(textToSpeak, locale, { audioSrc, rate: 1 })}
            aria-label="Listen"
            title="Listen"
            className="h-9 w-9 rounded-xl bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center transition active:scale-95"
          >
            <Volume2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => speakText(textToSpeak, locale, { rate: 0.65 })}
            aria-label="Listen slowly"
            title="Listen slowly"
            className="h-9 w-9 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-600 flex items-center justify-center transition active:scale-95"
          >
            <Turtle className="h-4 w-4" />
          </button>
        </div>

        <div>
          <p className="text-neutral-800 font-bold text-base lg:text-lg leading-snug">
            {question}
          </p>
          {showPronunciation && subtext && (
            <p className="text-xs lg:text-sm text-sky-600 font-medium mt-0.5">
              {subtext}
            </p>
          )}
        </div>

        <div className="absolute -left-2.5 top-1/2 w-0 h-0 border-y-8 border-y-transparent border-r-8 border-r-slate-200 -translate-y-1/2" />
      </div>
    </div>
  );
};
