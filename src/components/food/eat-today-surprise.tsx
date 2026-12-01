"use client";
/**
 * D152 — Eat today, simple: one "Surprise me" button that picks a savory dish (never sweet or a snack) you can eat in
 * Ho Chi Minh City today (it has at least one listed place). "Another one" never repeats the dish just shown.
 * The full filter/category screen is not accurate enough yet, so it only shows on staging (see EatTodayPage).
 */
import Link from "next/link";
import { ArrowRight, MapPin, Shuffle, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { useT } from "@/lib/i18n/use-t";
import { useFoodData } from "@/components/food/food-data";
import { buildAvailabilityIndex } from "@/lib/food/availability";
import { sized } from "@/components/food/dish-image";
import { DishArt } from "@/components/food/dish-art";
import { Button } from "@/components/ui/button";
import { TriedStampButton } from "@/components/passport/tried-stamp-button";
import { primaryRegion } from "@/components/passport/stamps";

const C = {
  title: { en: "What to eat today?", vi: "Hôm nay ăn gì?" },
  lead: { en: "Can't decide? Let us pick a savory dish you can eat in Sài Gòn today.", vi: "Chưa biết ăn gì? Để chúng tôi chọn một món mặn bạn có thể ăn ở Sài Gòn hôm nay." },
  surprise: { en: "Surprise me", vi: "Gợi ý bất ngờ" },
  another: { en: "Another one", vi: "Món khác" },
  view: { en: "View dish", vi: "Xem món" },
  where: { en: "Where to eat it", vi: "Ăn ở đâu" },
  more: { en: "+{n} more places", vi: "+{n} quán khác" },
} as const;

export function EatTodaySurprise() {
  const { locale } = useT();
  const L = (k: keyof typeof C) => C[k][locale];
  const { dishes, restaurants, links, regionById, provinceById } = useFoodData();
  const idx = useMemo(() => buildAvailabilityIndex(restaurants, links, { includeSamples: false }), [restaurants, links]);
  const pool = useMemo(() => dishes.filter((d) => d.category === "savory" && (idx.linksByDish.get(d.id)?.length ?? 0) > 0), [dishes, idx]);
  const [id, setId] = useState<string | null>(null);
  const [n, setN] = useState(0);
  const [failed, setFailed] = useState(false);
  const dish = id ? pool.find((d) => d.id === id) ?? null : null;

  const pick = () => {
    const choices = pool.length > 1 ? pool.filter((d) => d.id !== id) : pool;
    if (!choices.length) return;
    setId(choices[Math.floor(Math.random() * choices.length)].id);
    setN((x) => x + 1);
    setFailed(false);
  };

  const places = dish ? [...new Map((idx.linksByDish.get(dish.id) ?? []).map((l) => [l.restaurantId, restaurants.find((r) => r.id === l.restaurantId)])).values()].filter(Boolean) : [];
  const origin = dish ? (dish.origins.find((o) => o.role === "primary") ?? dish.origins[0]) : null;
  const photo = dish?.photos[0];

  return (
    <section className="mx-auto max-w-xl px-4 py-6 text-center md:py-12" data-testid="eat-today">
      <h1 className="font-display text-3xl text-forest md:text-5xl">{L("title")}</h1>
      {!dish && <p className="mx-auto mt-2 max-w-md text-muted">{L("lead")}</p>}
      {!dish && (
        <Button className="mt-8 h-14 rounded-full px-8 text-lg shadow-lg" onClick={pick} disabled={!pool.length} data-testid="eat-surprise">
          <Sparkles className="size-5" /> {L("surprise")}
        </Button>
      )}

      {dish && (
        <article key={n} className="mt-6 overflow-hidden rounded-3xl border border-line/80 bg-paper text-left shadow-sm motion-safe:animate-[fade-up_.35s_ease-out]" data-testid="eat-surprise-card" data-dish-id={dish.id} data-category={dish.category}>
          <div className="relative aspect-[16/9] max-h-[34vh] w-full bg-ivory-deep">
            {/* eslint-disable-next-line @next/next/no-img-element -- licensed Commons photo; static export */}
            {photo && !failed ? <img src={sized(photo.url, 960)} alt={`${dish.nameVi} — ${dish.nameEn}`} className="size-full object-cover" onError={() => setFailed(true)} />
              : <span className="grid size-full place-items-center"><DishArt type={dish.dishType} category={dish.category} size={140} /></span>}
          </div>
          <div className="space-y-3 p-5">
            <div>
              <h2 className="font-display text-3xl leading-tight" data-testid="eat-surprise-name">{dish.nameVi}</h2>
              <p className="text-muted">{dish.nameEn}{origin ? ` · ${origin.provinceId ? provinceById.get(origin.provinceId)?.nameVi : regionById.get(origin.regionId)?.nameVi}` : ""}</p>
            </div>
            <p className="text-[15px] leading-relaxed text-charcoal/85">{dish.description[locale]}</p>
            {places.length > 0 && (
              <div data-testid="eat-surprise-places">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{L("where")}</p>
                <ul className="mt-1.5 space-y-1">
                  {places.slice(0, 2).map((r) => (
                    <li key={r!.id}><Link href={`/places/${r!.id}/`} className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline"><MapPin className="size-4" />{r!.name}<span className="font-normal text-muted">· {r!.neighbourhood}</span></Link></li>
                  ))}
                </ul>
                {places.length > 2 && <Link href={`/dishes/${dish.id}/#hcmc-block`} className="mt-1 inline-block text-xs text-muted underline">{L("more").replace("{n}", String(places.length - 2))}</Link>}
              </div>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <Button asChild><Link href={`/dishes/${dish.id}/`} data-testid="eat-surprise-view">{L("view")} <ArrowRight /></Link></Button>
              <Button variant="outline" onClick={pick} data-testid="eat-surprise-again"><Shuffle /> {L("another")}</Button>
              <TriedStampButton dishId={dish.id} regionId={primaryRegion(dish)} testid="eat-surprise-tried" />
            </div>
          </div>
        </article>
      )}
    </section>
  );
}
