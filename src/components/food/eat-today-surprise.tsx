"use client";
/**
 * D152 — Eat today: "Surprise me" picks savory dishes (never sweet or a snack) you can eat in Ho Chi Minh City today
 * (each has at least one listed place).
 * D160 — the picks are a carousel: one shuffled deck of those dishes; swipe left/right (phones) or use the arrows
 * (computers, ←/→ keys) to move between them. D162: no per-card "next" button. Neighbouring cards peek at the sides so it reads as swipeable.
 */
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, Shuffle, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Dish } from "@/lib/data/schema";
import type { Recommendation, VenueMatch } from "@/lib/food/what-to-eat";
import { useT } from "@/lib/i18n/use-t";
import { useFoodData } from "@/components/food/food-data";
import { useWteRecommend } from "@/components/food/what-to-eat-view";
import { sized } from "@/components/food/dish-image";
import { DishArt } from "@/components/food/dish-art";
import { Button } from "@/components/ui/button";
import { TriedStampButton } from "@/components/passport/tried-stamp-button";
import { primaryRegion } from "@/components/passport/stamps";
import { cn } from "@/lib/utils";

const C = {
  title: { en: "What to eat today?", vi: "Hôm nay ăn gì?" },
  lead: { en: "Can't decide? Let us pick a savory dish that fits your filters, with a place to eat it nearby.", vi: "Chưa biết ăn gì? Để chúng tôi chọn một món mặn hợp bộ lọc của bạn, kèm quán gần bạn." },
  none: { en: "No savory dish with a place matches your filters. Change a filter below.", vi: "Không có món mặn nào có quán khớp bộ lọc. Hãy đổi bộ lọc bên dưới." },
  surprise: { en: "Surprise me", vi: "Gợi ý bất ngờ" },
  shuffle: { en: "Shuffle again", vi: "Xáo lại" },
  prev: { en: "Previous dish", vi: "Món trước" },
  next: { en: "Next dish", vi: "Món tiếp" },
  swipe: { en: "Swipe for more", vi: "Vuốt để xem thêm" },
  view: { en: "View dish", vi: "Xem món" },
  where: { en: "Where to eat it", vi: "Ăn ở đâu" },
  more: { en: "+{n} more places", vi: "+{n} quán khác" },
} as const;

const shuffle = <T,>(xs: T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function EatTodaySurprise() {
  const { locale } = useT();
  const L = (k: keyof typeof C) => C[k][locale];
  // D201: the same matches as the suggestions below (filters + saved preferences), savory only (D152), each with a place.
  const { res } = useWteRecommend();
  const pool = useMemo(() => res.allPlaced.filter((x) => x.dish.category === "savory" && x.venues.length > 0), [res]);
  const [deck, setDeck] = useState<Recommendation[]>([]);
  // D162: endless — the deck is laid out three times; we stay in the middle copy and quietly jump back to it after
  // a swipe or glide ends in the first or last copy, so there is no first or last card.
  const n = deck.length;
  const slides = useMemo(() => [...deck, ...deck, ...deck], [deck]);
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const gliding = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);

  const center = (k: number, smooth: boolean) => {
    const el = track.current, c = cards.current[k];
    if (!el || !c) return;
    // D172: phones line the card up on the left (only the next card peeks on the right); computers centre it.
    const phone = window.matchMedia("(max-width: 639px)").matches;
    el.scrollTo({ left: phone ? c.offsetLeft - 16 : c.offsetLeft - (el.clientWidth - c.clientWidth) / 2, behavior: smooth ? "smooth" : "instant" });
  };
  const recenter = (k: number) => {
    if (!n || (k >= n && k < 2 * n)) return;
    const m = ((k % n) + n) % n + n;
    center(m, false);
    setActive(m);
  };
  const start = () => { const d = shuffle(pool); setDeck(d); setActive(d.length); };
  // D201: a filter changed while the cards are showing → deal a new deck from the new matches (or none).
  const poolKey = pool.map((x) => x.dish.id).join();
  const [dealtKey, setDealtKey] = useState(poolKey);
  if (dealtKey !== poolKey) {
    setDealtKey(poolKey);
    if (n) start();
  }
  useEffect(() => { if (n) requestAnimationFrame(() => center(n, false)); }, [deck]); // eslint-disable-line react-hooks/exhaustive-deps
  // While an arrow/key glide runs, cards passing the middle must not change the active one.
  const go = (k: number) => {
    if (gliding.current) clearTimeout(gliding.current);
    gliding.current = setTimeout(() => { gliding.current = null; recenter(k); }, 700);
    center(k, true);
    setActive(k);
  };

  // The card in the middle of the track is the active one (swipes, arrows and keys all end there).
  useEffect(() => {
    const el = track.current;
    if (!el || !n) return;
    const io = new IntersectionObserver((es) => {
      if (gliding.current) return;
      for (const e of es) if (e.isIntersecting && e.intersectionRatio > 0.6) {
        const k = Number((e.target as HTMLElement).dataset.slide);
        setActive(k);
        if (settle.current) clearTimeout(settle.current);
        settle.current = setTimeout(() => recenter(k), 450); // after a swipe comes to rest
      }
    }, { root: el, threshold: [0.6] });
    cards.current.forEach((c) => c && io.observe(c));
    return () => io.disconnect();
  }, [slides]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="py-3 text-center md:py-10" data-testid="eat-today" aria-roledescription="carousel">
      <h1 className="px-4 font-display text-lg leading-tight text-forest md:text-4xl">{L("title")}</h1>
      {!n && (
        <>
          <p className="mx-auto mt-2 max-w-md px-4 text-muted">{L("lead")}</p>
          <Button className="mt-8 h-14 rounded-full px-8 text-lg shadow-lg" onClick={start} disabled={!pool.length} data-testid="eat-surprise">
            <Sparkles className="size-5" /> {L("surprise")}
          </Button>
          {!pool.length && <p className="mx-auto mt-3 max-w-md px-4 text-sm text-muted" data-testid="eat-surprise-none">{L("none")}</p>}
        </>
      )}

      {n > 0 && (
        <div className="relative mx-auto mt-2 max-w-5xl sm:mt-5">
          <p className="mb-1 flex items-center justify-center gap-3 text-xs text-muted sm:mt-2">
            <span aria-live="polite" data-testid="eat-surprise-count">{(active % n) + 1} / {n}</span>
            <span className="sm:hidden">· {L("swipe")}</span>
            <button type="button" onClick={start} className="inline-flex items-center gap-1 font-medium text-forest underline-offset-2 hover:underline" data-testid="eat-surprise-shuffle"><Shuffle className="size-3.5" /> {L("shuffle")}</button>
          </p>
          <div
            ref={track}
            className="no-scrollbar flex items-start snap-x snap-mandatory gap-3 overflow-x-auto scroll-pl-4 px-4 py-2 sm:py-4 sm:gap-0 sm:scroll-pl-0 sm:px-[calc(50%-17rem)]"
            tabIndex={0}
            aria-label={L("swipe")}
            onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); } }}
            data-testid="eat-surprise-track"
          >
            {slides.map((rec, k) => (
              <SurpriseCard key={`${rec.dish.id}-${k}`} dish={rec.dish} slide={k} index={k % n} total={n} active={k === active} places={rec.venues}
                ref={(el) => { cards.current[k] = el; }} L={L} />
            ))}
          </div>
          <button type="button" onClick={() => go(active - 1)} aria-label={L("prev")} data-testid="eat-surprise-prev"
            className="absolute left-2 top-[38%] hidden size-12 place-items-center rounded-full border border-line bg-paper/95 text-forest shadow-md disabled:opacity-30 sm:grid"><ChevronLeft className="size-6" /></button>
          <button type="button" onClick={() => go(active + 1)} aria-label={L("next")} data-testid="eat-surprise-next"
            className="absolute right-2 top-[38%] hidden size-12 place-items-center rounded-full border border-line bg-paper/95 text-forest shadow-md disabled:opacity-30 sm:grid"><ChevronRight className="size-6" /></button>
        </div>
      )}
    </section>
  );
}

function SurpriseCard({ dish, slide, index, total, active, places, ref, L }: {
  dish: Dish; slide: number; index: number; total: number; active: boolean; places: VenueMatch[]; ref: (el: HTMLElement | null) => void;
  L: (k: keyof typeof C) => string;
}) {
  const { locale } = useT();
  const { regionById, provinceById } = useFoodData();
  const [failed, setFailed] = useState(false);
  const origin = dish.origins.find((o) => o.role === "primary") ?? dish.origins[0];
  const photo = dish.photos[0];
  return (
    <article ref={ref} data-slide={slide} data-index={index} aria-roledescription="slide" aria-label={`${index + 1} / ${total}: ${dish.nameVi}`}
      className={cn("relative w-[calc(100%-3rem)] shrink-0 snap-start overflow-hidden sm:-mx-8 sm:snap-center rounded-3xl border border-line/80 bg-paper text-left transition-[transform,box-shadow] duration-300 sm:w-[34rem]",
        // D161: the middle card is the big one with a deep shadow; the side cards are smaller and dimmed.
        active ? "z-10 scale-100 shadow-[0_28px_60px_-22px_rgba(20,30,25,.55)]" : "origin-left scale-[.9] shadow-none sm:origin-center sm:scale-[.72]")}
      data-testid="eat-surprise-card" data-dish-id={dish.id} data-category={dish.category} data-active={active ? "1" : undefined}>
      {!active && <span className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-charcoal/50 to-charcoal/70 transition-opacity" aria-hidden data-testid="eat-surprise-dim" />}
      <div className="relative h-[clamp(130px,calc(100dvh-484px),340px)] w-full bg-ivory-deep sm:aspect-[4/3] sm:h-auto">
        {/* eslint-disable-next-line @next/next/no-img-element -- licensed Commons photo; static export */}
        {photo && !failed ? <img src={sized(photo.url, 960)} alt={`${dish.nameVi} — ${dish.nameEn}`} className="size-full object-cover" loading="lazy" onError={() => setFailed(true)} />
          : <span className="grid size-full place-items-center"><DishArt type={dish.dishType} category={dish.category} size={160} /></span>}
        {/* D175: AI-generated images are labelled as such (no credit line on this card). */}
        {photo && !failed && /AI-generated/i.test(photo.credit) && <span className="absolute left-2 top-2 rounded-full bg-charcoal/70 px-2 py-0.5 text-[10px] font-semibold text-paper" data-testid="ai-image-tag">{locale === "vi" ? "Ảnh AI" : "AI image"}</span>}
      </div>
      <div className="space-y-2 p-3.5 sm:space-y-2.5 sm:p-4">
        <div>
          <h2 className="font-display text-xl leading-tight sm:text-2xl" data-testid="eat-surprise-name">{dish.nameVi}</h2>
          <p className="truncate text-xs text-muted">{dish.nameEn} · {origin.provinceId ? provinceById.get(origin.provinceId)?.nameVi : regionById.get(origin.regionId)?.nameVi}</p>
        </div>
        <p className="line-clamp-2 text-[13px] leading-snug text-charcoal/85">{dish.description[locale]}</p>
        {places.length > 0 && (
          <div data-testid="eat-surprise-places">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{L("where")}</p>
            <ul className="mt-1 space-y-0.5">
              {/* D201: matching places, nearest first (from the Distance-from origin), with the distance. */}
              {places.slice(0, 2).map(({ restaurant: r, km }) => (
                <li key={r.id}><Link href={`/places/${r.id}/`} className="group flex items-start gap-1 text-[13px]"><MapPin className="mt-0.5 size-3.5 shrink-0 text-forest" /><span className="min-w-0"><span className="block truncate font-medium text-forest group-hover:underline">{r.name}</span><span className="block truncate text-[11px] text-muted" data-testid="eat-surprise-km">{km.toFixed(1)} km · {r.neighbourhood}</span></span></Link></li>
              ))}
            </ul>
            {places.length > 2 && <Link href={`/dishes/${dish.id}/#hcmc-block`} className="mt-0.5 inline-block text-[11px] text-muted underline">{L("more").replace("{n}", String(places.length - 2))}</Link>}
          </div>
        )}
        {/* D173: both actions on one row */}
        <div className="flex flex-nowrap items-center gap-2 pt-0.5">
          <Button asChild size="sm" className="h-9 shrink-0"><Link href={`/dishes/${dish.id}/`} data-testid="eat-surprise-view">{L("view")} <ArrowRight /></Link></Button>
          <TriedStampButton dishId={dish.id} regionId={primaryRegion(dish)} testid="eat-surprise-tried" compact className="shrink-0" />
        </div>
      </div>
    </article>
  );
}
