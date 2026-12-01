"use client";
/**
 * D155 — Quick collections and More ways to choose, shown as previews with a "Coming soon" badge: they depend on the
 * dish tags and filters that are not accurate enough yet (D152), so on the live site they cannot be tapped.
 */
import { useT } from "@/lib/i18n/use-t";
import { COLLECTIONS, MODES } from "@/lib/food/what-to-eat-presets";
import { DishArt } from "@/components/food/dish-art";

const C = {
  collections: { en: "Quick collections", vi: "Bộ sưu tập nhanh" },
  modes: { en: "More ways to choose", vi: "Thêm cách chọn" },
  soon: { en: "Coming soon", vi: "Sắp có" },
} as const;

export function ComingSoonBadge({ className = "" }: { className?: string }) {
  const { locale } = useT();
  return <span className={`inline-flex shrink-0 items-center rounded-full bg-[#fff1c2] px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#6b5210] ring-1 ring-[#e4c35a] ${className}`} data-testid="coming-soon">{C.soon[locale]}</span>;
}

export function EatTodayComingSoon() {
  const { locale: l } = useT();
  return (
    <section className="mx-auto max-w-6xl px-4 pb-12 md:px-6" data-testid="eat-today-coming-soon">
      <h2 className="flex flex-wrap items-center gap-2 font-display text-2xl text-forest">{C.collections[l]} <ComingSoonBadge /></h2>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {COLLECTIONS.map((p) => (
          <li key={p.id} className="relative flex items-center gap-3 rounded-3xl border border-line/80 bg-paper/70 p-3 opacity-75" data-testid="soon-collection">
            <DishArt type={p.art} category="savory" size={48} className="bg-ivory grayscale-[40%]" />
            <span className="min-w-0"><span className="block font-display text-[15px] leading-tight">{p.name.vi}</span><span className="block text-[11.5px] text-muted">{l === "vi" ? p.blurb.vi : `${p.name.en} · ${p.blurb.en}`}</span></span>
          </li>
        ))}
      </ul>
      <h3 className="mt-6 flex flex-wrap items-center gap-2 font-display text-xl text-forest">{C.modes[l]} <ComingSoonBadge /></h3>
      <ul className="mt-3 flex flex-wrap gap-2">
        {MODES.map((p) => (
          <li key={p.id} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper/70 px-3 py-1.5 text-sm opacity-75" data-testid="soon-mode"><DishArt type={p.art} category="savory" size={20} ring={false} />{p.name[l]}</li>
        ))}
      </ul>
    </section>
  );
}
