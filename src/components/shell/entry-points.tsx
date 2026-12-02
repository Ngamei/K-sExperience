"use client";
import Link from "next/link";
import { ArrowRight, Map as MapIcon, Utensils } from "lucide-react";
import { useT } from "@/lib/i18n/use-t";
import { cn } from "@/lib/utils";

/**
 * Sprint 5 C5 — two separate entry points for two different jobs:
 *  · "Where does this dish come from?" → the Culinary Atlas (food map of Vietnam, Discover, catalogue);
 *  · "Find food near me" → the lunch shortlist (What to eat: branch, price, hours, directions).
 * Each side links to the other with the same wording, so neither job is buried inside the other.
 */
const COPY = {
  near: { en: "Find food near me", vi: "Tìm món ăn gần tôi" },
  nearSub: { en: "Hungry now? Places with price, hours and directions", vi: "Đói rồi? Quán có giá, giờ mở cửa và chỉ đường" },
  atlas: { en: "Where does this dish come from?", vi: "Món này từ đâu?" },
  atlasSub: { en: "Explore Vietnam's food map by region", vi: "Khám phá bản đồ ẩm thực theo vùng miền" },
} as const;

function EntryLink({ href, icon, title, sub, testid, className }: { href: string; icon: React.ReactNode; title: string; sub: string; testid: string; className?: string }) {
  return (
    <Link href={href} data-testid={testid}
      className={cn("group flex items-center gap-2.5 rounded-2xl border border-forest/25 bg-paper px-3 py-2 text-left transition-colors hover:border-forest/60", className)}>
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sage-soft text-forest">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13.5px] font-semibold leading-tight text-forest">{title}</span>
        <span className="block truncate text-[11.5px] text-muted">{sub}</span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-forest transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

/** Shown on the Atlas (food map, Discover): the way to today's meal. `compact`: a small floating pill (Food Map, D131). */
export function NearMeEntry({ className, compact }: { className?: string; compact?: boolean }) {
  const { locale: l } = useT();
  if (compact)
    return (
      <Link href="/what-to-eat/" data-testid="entry-near" title={COPY.nearSub[l]}
        className={cn("inline-flex h-9 items-center gap-1.5 rounded-full bg-forest pl-1.5 pr-3.5 text-[12.5px] font-semibold text-ivory transition-colors hover:bg-forest-soft", className)}>
        <span className="grid size-6 place-items-center rounded-full bg-ivory/15"><Utensils className="size-3.5" /></span>
        {COPY.near[l]}
      </Link>
    );
  return <EntryLink href="/what-to-eat/" icon={<Utensils className="size-4" />} title={COPY.near[l]} sub={COPY.nearSub[l]} testid="entry-near" className={className} />;
}

/** Shown on the lunch shortlist: the way back to the Atlas. */
export function AtlasEntry({ className }: { className?: string }) {
  const { locale: l, here } = useT();
  return <EntryLink href="/" icon={<MapIcon className="size-4" />} title={COPY.atlas[l]} sub={here(COPY.atlasSub[l])} testid="entry-atlas" className={className} />;
}
