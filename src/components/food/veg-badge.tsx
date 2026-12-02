"use client";
import { Leaf } from "lucide-react";
import { useMemo } from "react";
import type { Dish } from "@/lib/data/schema";
import { vegLevel, VEG_LABEL, type VegLevel } from "@/lib/food/vegetarian";
import { useT } from "@/lib/i18n/use-t";
import { cn } from "@/lib/utils";
import { useFoodData } from "./food-data";

/** The restaurant's vegetarian level from its name and its listed dishes (candidate links excluded). */
export function useVegLevels(): Map<string, VegLevel> {
  const { restaurants, links, dishById } = useFoodData();
  return useMemo(() => {
    const by = new Map<string, Dish[]>();
    for (const l of links) {
      if (l.status === "candidate") continue;
      const d = dishById.get(l.dishId);
      if (d) by.set(l.restaurantId, [...(by.get(l.restaurantId) ?? []), d]);
    }
    const out = new Map<string, VegLevel>();
    for (const r of restaurants) { const v = vegLevel(r.name, by.get(r.id) ?? []); if (v) out.set(r.id, v); }
    return out;
  }, [restaurants, links, dishById]);
}

export function VegBadge({ level, className }: { level: VegLevel | null | undefined; className?: string }) {
  const { locale } = useT();
  if (!level) return null;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
      level === "only" ? "bg-[#2f6b3a] text-white" : "bg-[#e3efd9] text-[#2f5a2a] ring-1 ring-[#b9d4a7]", className)}
      data-testid={`veg-${level}`}>
      <Leaf className="size-3" aria-hidden /> {VEG_LABEL[level][locale]}
    </span>
  );
}
