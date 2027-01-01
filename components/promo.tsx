import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";

export const Promo = () => {
  return (
    <div className="border-2 rounded-2xl p-4 space-y-4 bg-white">
      <div className="space-y-2">
        <div className="flex items-center gap-x-2">
          <Image src="/unlimited.svg" alt="Trilingo Plus" height={26} width={26} />
          <h3 className="font-extrabold text-lg text-neutral-800">
            Trilingo Plus
          </h3>
        </div>
        <p className="text-muted-foreground text-sm">
          Unlock unlimited hearts for relaxed practice across all 4 languages!
        </p>
      </div>
      <Button asChild variant="super" className="w-full" size="lg">
        <Link href="/shop">Enable in Shop</Link>
      </Button>
    </div>
  );
};
