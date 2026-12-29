"use client";

import Image from "next/image";
import Link from "next/link";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuthModal } from "@/store/use-auth-modal";

export const Header = () => {
  const { open } = useAuthModal();

  return (
    <header className="h-20 w-full border-b-2 border-slate-200 px-4 bg-white">
      <div className="lg:max-w-screen-lg mx-auto flex items-center justify-between h-full">
        <Link href="/" className="flex items-center gap-x-3">
          <Image src="/mascot.svg" height={40} width={40} alt="Trilingo Mascot" />
          <span className="text-2xl font-extrabold text-green-600 tracking-wide">
            Trilingo
          </span>
        </Link>
        <div className="flex items-center gap-x-2">
          <Button size="sm" variant="ghost" asChild>
            <a href="/api/download-apk" download="Trilingo.apk">
              <Download className="h-4 w-4 mr-1.5" />
              Android APK
            </a>
          </Button>
          <Button size="sm" variant="ghost" onClick={() => open()}>
            Profile
          </Button>
          <Button size="sm" variant="secondary" asChild>
            <Link href="/learn">Start Learning</Link>
          </Button>
        </div>
      </div>
    </header>
  );
};
