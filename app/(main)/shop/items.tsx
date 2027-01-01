"use client";

import { toast } from "sonner";
import Image from "next/image";
import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { MAX_HEARTS, POINTS_TO_REFILL } from "@/constants";
import { refillHearts } from "@/actions/user-progress";
import { toggleProSubscription } from "@/actions/user-subscription";

type Props = {
  hearts: number;
  points: number;
  hasActiveSubscription: boolean;
};

export const Items = ({ hearts, points, hasActiveSubscription }: Props) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const onRefillHearts = () => {
    if (pending || hearts === MAX_HEARTS || points < POINTS_TO_REFILL) {
      return;
    }

    startTransition(() => {
      refillHearts()
        .then((res) => {
          if (res?.error) {
            toast.error(res.error);
          } else {
            toast.success("Hearts refilled to 5!");
            router.refresh();
          }
        })
        .catch(() => toast.error("Something went wrong"));
    });
  };

  const onTogglePro = () => {
    startTransition(() => {
      toggleProSubscription()
        .then((res) => {
          toast.success(
            res.isPro
              ? "Trilingo Plus enabled — unlimited hearts!"
              : "Switched back to standard 5-heart mode."
          );
          router.refresh();
        })
        .catch(() => toast.error("Something went wrong"));
    });
  };

  return (
    <ul className="w-full">
      <li className="flex items-center w-full p-4 gap-x-4 border-t-2">
        <Image src="/heart.svg" alt="Heart" height={56} width={56} />
        <div className="flex-1">
          <p className="text-neutral-800 text-base lg:text-xl font-bold">
            Refill hearts
          </p>
          <p className="text-sm text-slate-500">
            Restore all {MAX_HEARTS} hearts using your earned XP.
          </p>
        </div>
        <Button
          onClick={onRefillHearts}
          disabled={pending || hearts === MAX_HEARTS || points < POINTS_TO_REFILL}
        >
          {hearts === MAX_HEARTS ? (
            "full"
          ) : (
            <div className="flex items-center gap-x-1">
              <Image src="/points.svg" alt="Points" height={20} width={20} />
              <span>{POINTS_TO_REFILL}</span>
            </div>
          )}
        </Button>
      </li>
      <li className="flex items-center w-full p-4 pt-6 gap-x-4 border-t-2">
        <Image src="/unlimited.svg" alt="Unlimited" height={56} width={56} />
        <div className="flex-1">
          <p className="text-neutral-800 text-base lg:text-xl font-bold">
            Trilingo Plus — Unlimited hearts
          </p>
          <p className="text-sm text-slate-500">
            Practice Spanish, Japanese, Chinese &amp; Russian without running out of hearts.
          </p>
        </div>
        <Button
          onClick={onTogglePro}
          disabled={pending}
          variant={hasActiveSubscription ? "default" : "super"}
        >
          {hasActiveSubscription ? "active ✓" : "enable free"}
        </Button>
      </li>
    </ul>
  );
};
