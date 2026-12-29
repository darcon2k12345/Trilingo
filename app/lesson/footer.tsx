"use client";

import { useEffect } from "react";
import { useMedia } from "react-use";
import { CheckCircle, XCircle, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Props = {
  onCheck: () => void;
  status: "correct" | "wrong" | "none" | "completed";
  disabled?: boolean;
  lessonId?: number;
  correctSolution?: string | null;
  comboBonus?: number;
};

export const Footer = ({
  onCheck,
  status,
  disabled,
  lessonId,
  correctSolution,
  comboBonus = 0,
}: Props) => {
  const isMobile = useMedia("(max-width: 1024px)", false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      // Avoid double-triggering when focus is inside the TYPE text input (which handles Enter directly)
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" && status === "none") return;
      if (!disabled) {
        e.preventDefault();
        onCheck();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCheck, disabled, status]);

  return (
    <footer
      className={cn(
        "lg:h-[120px] min-h-[96px] border-t-2 transition-colors",
        status === "correct" && "border-transparent bg-green-100",
        status === "wrong" && "border-transparent bg-rose-100"
      )}
    >
      <div className="max-w-[1140px] h-full mx-auto flex items-center justify-between px-6 lg:px-10 py-3 gap-x-4">
        {status === "correct" && (
          <div className="text-green-600 font-bold text-base lg:text-2xl flex items-center gap-x-3">
            <CheckCircle className="h-7 w-7 lg:h-10 lg:w-10 shrink-0" />
            <div>
              <p>Nicely done!</p>
              {comboBonus > 0 && (
                <p className="text-xs lg:text-sm font-semibold text-amber-600 flex items-center gap-x-1">
                  <Sparkles className="h-3.5 w-3.5" />+{comboBonus} combo bonus XP!
                </p>
              )}
            </div>
          </div>
        )}

        {status === "wrong" && (
          <div className="text-rose-600 font-bold text-base lg:text-xl flex items-center gap-x-3">
            <XCircle className="h-7 w-7 lg:h-10 lg:w-10 shrink-0" />
            <div>
              <p>Not quite — we&apos;ll review this again!</p>
              {correctSolution && (
                <p className="text-sm font-semibold text-rose-700 mt-0.5">
                  Correct answer: <span className="underline">{correctSolution}</span>
                </p>
              )}
            </div>
          </div>
        )}

        {status === "completed" && (
          <Button
            variant="default"
            size={isMobile ? "sm" : "lg"}
            onClick={() => (window.location.href = `/lesson/${lessonId}`)}
          >
            Practice again
          </Button>
        )}

        <Button
          id="lesson-check-btn"
          disabled={disabled}
          className="ml-auto"
          onClick={onCheck}
          size={isMobile ? "sm" : "lg"}
          variant={status === "wrong" ? "danger" : "secondary"}
        >
          {status === "none" && "Check"}
          {status === "correct" && "Continue"}
          {status === "wrong" && "Got it"}
          {status === "completed" && "Continue"}
        </Button>
      </div>
    </footer>
  );
};
