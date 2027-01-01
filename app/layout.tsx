import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { ExitModal } from "@/components/modals/exit-modal";
import { HeartsModal } from "@/components/modals/hearts-modal";
import { PracticeModal } from "@/components/modals/practice-modal";
import { GuidebookModal } from "@/components/modals/guidebook-modal";
import { AuthModal } from "@/components/modals/auth-modal";
import { FlashcardsModal } from "@/components/modals/flashcards-modal";
import "./globals.css";

const font = Nunito({ subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "Trilingo — Learn Venezuelan Spanish, Japanese, Chinese & Russian",
  description:
    "Interactive bite-sized lessons with breath-paced native voices, flashcards, sentence matching, speaking & voice replies, CEFR levels, and parallel-text stories.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={font.className}>
        <Toaster />
        <ExitModal />
        <HeartsModal />
        <PracticeModal />
        <GuidebookModal />
        <FlashcardsModal />
        <AuthModal />
        {children}
      </body>
    </html>
  );
}
