"use client";
/**
 * D143 — the Watch feed: food videos one per screen, swipe up/down for the next (scroll snap). The first video
 * needs a tap ("Start watching") — after that only the video on screen loads its platform player (muted, as phones
 * require), the others show our own poster. Each video carries a place bar: tap it, or swipe left anywhere outside
 * the player, to open that restaurant (a swipe inside another company's player belongs to that player).
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, ExternalLink, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { VIDEOS, embedUrl, PLATFORM_LABEL, type Video } from "@/lib/media/videos";
import { useT } from "@/lib/i18n/use-t";
import { useFoodData } from "@/components/food/food-data";
import { DishPoster } from "./videos-panel";
import { PLATFORM_COLOR } from "./video-card";

const COPY = {
  title: { en: "Watch", vi: "Xem" },
  start: { en: "Start watching", vi: "Bắt đầu xem" },
  startNote: { en: "Videos play from YouTube, TikTok and Instagram, which set their own cookies.", vi: "Video phát từ YouTube, TikTok và Instagram — các nền tảng này dùng cookie riêng." },
  hint: { en: "Swipe up for the next video · swipe left for the place", vi: "Vuốt lên để xem video tiếp · vuốt trái để mở quán" },
  place: { en: "Place", vi: "Quán" },
  watchOn: { en: "Watch on", vi: "Xem trên" },
} as const;

export function WatchFeed() {
  const { locale } = useT();
  const router = useRouter();
  const params = useSearchParams();
  const { dishById, restaurants } = useFoodData();
  const order = useMemo(() => {
    const first = params.get("v");
    const i = VIDEOS.findIndex((v) => v.id === first);
    return i > 0 ? [VIDEOS[i], ...VIDEOS.slice(0, i), ...VIDEOS.slice(i + 1)] : VIDEOS;
  }, [params]);
  const [started, setStarted] = useState(false);
  const [active, setActive] = useState(0);
  const slides = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting && e.intersectionRatio > 0.6) setActive(Number((e.target as HTMLElement).dataset.index));
    }, { threshold: [0.6] });
    slides.current.forEach((s) => s && io.observe(s));
    return () => io.disconnect();
  }, [order]);

  // Swipe left (outside the player) → that video's place.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
  const onTouchEnd = (v: Video) => (e: React.TouchEvent) => {
    const t = touch.current; touch.current = null;
    if (!t) return;
    const dx = e.changedTouches[0].clientX - t.x, dy = e.changedTouches[0].clientY - t.y;
    if (dx < -70 && Math.abs(dx) > Math.abs(dy) * 1.5) router.push(`/places/${v.restaurantId}/`);
  };

  return (
    <div className="relative h-full bg-[#1E1F1C] text-white" data-testid="watch-feed">
      <div className="no-scrollbar h-full snap-y snap-mandatory overflow-y-auto">
        {order.map((v, i) => {
          const place = restaurants.find((r) => r.id === v.restaurantId);
          const dish = dishById.get(v.dishId);
          const live = started && i === active;
          return (
            <section key={v.id} ref={(el) => { slides.current[i] = el; }} data-index={i} data-video={v.id} data-testid="watch-slide"
              className="relative flex h-full snap-start snap-always flex-col gap-2 px-3 pb-3 pt-3" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd(v)}>
              <div className="flex items-center justify-between text-xs text-white/70">
                <span className="font-display text-lg text-white">{COPY.title[locale]}</span>
                <span>{i + 1} / {order.length}</span>
              </div>
              <div className="relative mx-auto min-h-0 w-full max-w-md flex-1 overflow-hidden rounded-2xl bg-[#3C3A35]">
                {live ? (
                  <iframe src={embedUrl(v, { autoplay: true, muted: true })} title={`${PLATFORM_LABEL[v.platform]}: ${v.title}`} className="size-full border-0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen data-testid="watch-frame" />
                ) : (
                  <>
                    <span className="absolute inset-0 opacity-80"><DishPoster dish={dish} /></span>
                    <span className="absolute left-3 top-3 rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: PLATFORM_COLOR[v.platform] }}>{PLATFORM_LABEL[v.platform]}</span>
                    {!started && i === active && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/45 p-6 text-center">
                        <button type="button" onClick={() => setStarted(true)} className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-charcoal" data-testid="watch-start"><Play className="size-5 fill-charcoal" /> {COPY.start[locale]}</button>
                        <p className="max-w-xs text-xs text-white/80">{COPY.startNote[locale]}</p>
                      </div>
                    )}
                  </>
                )}
              </div>
              <p className="mx-auto flex w-full max-w-md items-center justify-between gap-2 text-[12px] text-white/80">
                <span className="truncate">{v.creator ?? PLATFORM_LABEL[v.platform]} · {v.title}</span>
                <a href={v.url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 text-white underline-offset-2 hover:underline">{COPY.watchOn[locale]} {PLATFORM_LABEL[v.platform]} <ExternalLink className="size-3" /></a>
              </p>
              {place && (
                <Link href={`/places/${place.id}/`} className="mx-auto flex h-16 w-full max-w-md items-center gap-3 rounded-2xl bg-paper px-3 text-charcoal" data-testid="watch-place">
                  <span className="size-11 shrink-0 overflow-hidden rounded-xl"><DishPoster dish={dish} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{place.name}{dish ? ` · ${dish.nameVi}` : ""}</span>
                    <span className="block truncate text-xs text-muted">{place.neighbourhood}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center text-xs font-semibold text-forest">{COPY.place[locale]} <ChevronRight className="size-4" /></span>
                </Link>
              )}
              <p className="text-center text-[11px] text-white/55">{COPY.hint[locale]}</p>
            </section>
          );
        })}
      </div>
    </div>
  );
}
