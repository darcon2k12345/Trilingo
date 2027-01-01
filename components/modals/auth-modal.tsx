"use client";

import Image from "next/image";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AVATAR_OPTIONS } from "@/constants";
import { signInProfile } from "@/actions/auth";
import { useAuthModal } from "@/store/use-auth-modal";
import { cn } from "@/lib/utils";

const LANGUAGE_CHOICES = [
  { id: 1, title: "Venezuelan Spanish", flag: "/ve.svg" },
  { id: 2, title: "Japanese", flag: "/jp.svg" },
  { id: 3, title: "Chinese", flag: "/cn.svg" },
  { id: 4, title: "Russian", flag: "/ru.svg" },
];

export const AuthModal = () => {
  const [isClient, setIsClient] = useState(false);
  const { isOpen, defaultCourseId, close } = useAuthModal();
  const [name, setName] = useState("");
  const [avatarSrc, setAvatarSrc] = useState("/mascot.svg");
  const [courseId, setCourseId] = useState(defaultCourseId ?? 1);
  const [pending, startTransition] = useTransition();

  useEffect(() => setIsClient(true), []);
  useEffect(() => {
    if (defaultCourseId) setCourseId(defaultCourseId);
  }, [defaultCourseId]);

  if (!isClient) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(() => {
      signInProfile({
        name: name.trim() || "Explorer",
        avatarSrc,
        courseId,
      })
        .then(() => close())
        .catch(() => toast.error("Could not save profile. Please try again."));
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-center mb-2">
            <Image src={avatarSrc} alt="Profile avatar" height={64} width={64} />
          </div>
          <DialogTitle className="text-center font-extrabold text-2xl">
            Create your Trilingo profile
          </DialogTitle>
          <DialogDescription className="text-center text-sm">
            Track your XP, streaks, hearts, and leaderboard rank across all 4 languages.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          <div className="space-y-1.5">
            <label
              htmlFor="learner-name"
              className="text-xs font-extrabold uppercase tracking-wider text-slate-500"
            >
              Display Name
            </label>
            <input
              id="learner-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex"
              maxLength={32}
              className="w-full rounded-xl border-2 border-slate-200 px-4 py-2.5 text-base font-bold text-neutral-800 focus:outline-none focus:border-green-500"
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Choose Avatar
            </p>
            <div className="grid grid-cols-6 gap-2">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.src}
                  type="button"
                  onClick={() => setAvatarSrc(opt.src)}
                  className={cn(
                    "p-2 rounded-xl border-2 flex items-center justify-center transition",
                    avatarSrc === opt.src
                      ? "border-green-500 bg-green-50"
                      : "border-slate-200 hover:bg-slate-50"
                  )}
                  title={opt.label}
                >
                  <Image src={opt.src} alt={opt.label} height={32} width={32} />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Starting Language
            </p>
            <div className="grid grid-cols-2 gap-2">
              {LANGUAGE_CHOICES.map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setCourseId(lang.id)}
                  className={cn(
                    "flex items-center gap-x-2.5 px-3 py-2 rounded-xl border-2 font-bold text-sm transition",
                    courseId === lang.id
                      ? "border-sky-400 bg-sky-50 text-sky-700"
                      : "border-slate-200 hover:bg-slate-50 text-neutral-700"
                  )}
                >
                  <Image
                    src={lang.flag}
                    alt={lang.title}
                    width={24}
                    height={18}
                    className="rounded-sm border"
                  />
                  {lang.title}
                </button>
              ))}
            </div>
          </div>

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            className="w-full"
            disabled={pending}
          >
            {pending ? "Starting..." : "Start Learning"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
