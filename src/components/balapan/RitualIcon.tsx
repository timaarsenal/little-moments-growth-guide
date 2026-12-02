import { Moon, Repeat, Sun, UtensilsCrossed } from "lucide-react";

import { BedtimeRitual } from "@/components/illustrations";
import { cn } from "@/lib/utils";

/** Icon by the ritual's anchor: sun after waking, plate before meals, moon only for sleep. */
export function RitualIcon({ anchor, className }: { anchor: string; className?: string }) {
  if (anchor === "bed") return <BedtimeRitual className={cn("h-8 w-9 shrink-0", className)} />;
  const Icon = anchor === "wake" ? Sun : anchor === "meal" ? UtensilsCrossed : anchor === "nap" ? Moon : Repeat;
  return <Icon className={cn("size-6 shrink-0 text-sleep-foreground", className)} aria-hidden />;
}
