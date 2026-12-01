/** D150 — the stamps of the Food Passport: round dish stamps, visa-style restaurant stamps and the region seal. */
import { Star } from "lucide-react";
import type { Dish } from "@/lib/data/schema";
import { DishArt } from "@/components/food/dish-art";
import { inkFor, placeInk, stampDate, tiltFor } from "@/lib/food/stamp";
import { cn } from "@/lib/utils";

export const primaryRegion = (d: Dish) => (d.origins.find((o) => o.role === "primary") ?? d.origins[0]).regionId;

/** Round dish stamp in the ink of the dish's region. */
export function DishStamp({ dish, date, size = 112, animate = false, className }: { dish: Dish; date: string; size?: number; animate?: boolean; className?: string }) {
  const ink = inkFor(primaryRegion(dish));
  const small = size < 100;
  return (
    <span
      className={cn("stamp-ink relative inline-flex shrink-0 flex-col items-center justify-center rounded-full text-center font-stamp", animate && "animate-stamp-in", className)}
      style={{ width: size, height: size, color: ink, border: `${small ? 3 : 4}px double ${ink}`, ["--tilt" as string]: `${tiltFor(dish.id)}deg`, transform: "rotate(var(--tilt))" }}
      data-testid="dish-stamp" data-dish-id={dish.id}
    >
      <DishArt type={dish.dishType} category={dish.category} size={small ? 26 : 34} ring={false} className="bg-transparent" />
      <span className={cn("line-clamp-2 max-w-[82%] py-px font-bold uppercase leading-[1.3]", small ? "text-[8.5px]" : "text-[10.5px]")}>{dish.nameVi}</span>
      <span className={small ? "text-[8px]" : "text-[9.5px]"}>{stampDate(date)}</span>
    </span>
  );
}

/** A dish still to collect: a faint dashed circle. */
export function EmptyStamp({ dish, size = 88 }: { dish: Dish; size?: number }) {
  return (
    <span className="inline-flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-full border-[1.5px] border-dashed border-[#BFB096] text-center text-[#7A6A52]" style={{ width: size, height: size }} data-testid="empty-stamp">
      <DishArt type={dish.dishType} category={dish.category} size={22} ring={false} className="bg-transparent opacity-45 grayscale" />
      <span className="line-clamp-2 max-w-[80%] py-px text-[9px] leading-[1.3]">{dish.nameVi}</span>
    </span>
  );
}

/** Visa-style "entry" stamp for a restaurant. */
export function PlaceStamp({ id, name, area, date, className }: { id: string; name: string; area?: string; date: string; className?: string }) {
  const ink = placeInk(id);
  return (
    <span className={cn("stamp-ink inline-flex flex-col gap-px rounded-md px-3 py-2 font-stamp", className)}
      style={{ color: ink, border: `3px solid ${ink}`, ["--tilt" as string]: `${tiltFor(id) / 2}deg`, transform: "rotate(var(--tilt))" }} data-testid="place-stamp" data-place-id={id}>
      <span className="text-[9px] tracking-[0.18em]">ENTRY · VÀO QUÁN</span>
      <span className="text-[14px] font-bold uppercase leading-tight">{name}</span>
      <span className="text-[10px] uppercase">{[area, stampDate(date)].filter(Boolean).join(" · ")}</span>
    </span>
  );
}

/** Gold seal for a completed region. */
export function RegionSeal({ name, count }: { name: string; count: number }) {
  return (
    <span className="inline-flex size-24 -rotate-6 flex-col items-center justify-center rounded-full bg-ochre text-center text-[#3A2A0E] shadow-[inset_0_0_0_4px_#E3B964,inset_0_0_0_6px_#A9792A]" data-testid="region-seal">
      <Star className="size-5" aria-hidden />
      <span className="font-display text-[12px] font-semibold leading-tight">{name}</span>
      <span className="text-[9px] font-semibold tracking-wider">{count}/{count} ✓</span>
    </span>
  );
}
