"use client";

import Image from "next/image";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { quickStartCourse } from "@/actions/auth";

const FOOTER_LANGUAGES = [
  { id: 1, title: "Venezuelan Spanish", flag: "/ve.svg" },
  { id: 2, title: "Japanese", flag: "/jp.svg" },
  { id: 3, title: "Chinese", flag: "/cn.svg" },
  { id: 4, title: "Russian", flag: "/ru.svg" },
];

export const Footer = () => {
  const [pending, startTransition] = useTransition();

  return (
    <footer className="hidden lg:block h-20 w-full border-t-2 border-slate-200 p-2 bg-white">
      <div className="max-w-screen-lg mx-auto flex items-center justify-evenly h-full">
        {FOOTER_LANGUAGES.map((lang) => (
          <Button
            key={lang.id}
            size="lg"
            variant="ghost"
            className="w-full"
            disabled={pending}
            onClick={() => startTransition(() => { quickStartCourse(lang.id); })}
          >
            <Image
              src={lang.flag}
              alt={lang.title}
              height={28}
              width={36}
              className="mr-3 rounded-md border"
            />
            {lang.title}
          </Button>
        ))}
      </div>
    </footer>
  );
};
