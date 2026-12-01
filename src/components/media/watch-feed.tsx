"use client";
/**
 * D146 — Inspo: food videos full screen, one per screen; swipe up/down for the next (scroll snap). Like Threads,
 * everything on top is transparent and rimless — ✕ / "Inspo" / sound at the top, the place line and the icon-only
 * menu at the bottom float on the video with a soft shadow; the app header and tab bar are hidden on this page.
 * The first video needs a tap ("Start watching"): only then do the platforms' players (and cookies) load, and only
 * the video on screen. Swipe left on our layer (not inside the player) or tap the arrow → that restaurant.
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Play, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { VIDEOS, embedUrl, PLATFORM_LABEL, type Video } from "@/lib/media/videos";
import { useT } from "@/lib/i18n/use-t";
import { useFoodData } from "@/components/food/food-data";
import { getExperience, loc, navFor } from "@/experiences/registry";
import { NAV_ICONS } from "@/components/shell/icons";
import { previousPath } from "@/lib/nav-history";
import { cn } from "@/lib/utils";
import { DishPoster } from "./videos-panel";
import { PLATFORM_COLOR } from "./video-card";

const COPY = {
  close: { en: "Close Inspo", vi: "Đóng Inspo" },
  start: { en: "Start watching", vi: "Bắt đầu xem" },
  startNote: { en: "Videos play from YouTube, TikTok and Instagram, which set their own cookies.", vi: "Video phát từ YouTube, TikTok và Instagram — các nền tảng này dùng cookie riêng." },
  soundOn: { en: "Sound on", vi: "Bật tiếng" },
  soundOff: { en: "Sound off", vi: "Tắt tiếng" },
  openPlace: { en: "Open the place", vi: "Mở quán" },
  watchOn: { en: "Watch on", vi: "Xem trên" },
} as const;

const SHADOW = "[filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.7))]";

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
  const [muted, setMuted] = useState(true);
  const [active, setActive] = useState(0);
  const slides = useRef<(HTMLElement | null)[]>([]);
  const nav = navFor(getExperience("food")).filter((n) => n.mobile);

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting && e.intersectionRatio > 0.6) setActive(Number((e.target as HTMLElement).dataset.index));
    }, { threshold: [0.6] });
    slides.current.forEach((s) => s && io.observe(s));
    return () => io.disconnect();
  }, [order]);

  const close = () => {
    const prev = previousPath();
    if (prev && !prev.startsWith("/inspo") && !prev.startsWith("/watch")) router.push(prev); else router.push("/");
  };

  // Swipe left (on our layer, outside the player) → that video's place.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
  const onTouchEnd = (v: Video) => (e: React.TouchEvent) => {
    const t = touch.current; touch.current = null;
    if (!t) return;
    const dx = e.changedTouches[0].clientX - t.x, dy = e.changedTouches[0].clientY - t.y;
    if (dx < -70 && Math.abs(dx) > Math.abs(dy) * 1.5) router.push(`/places/${v.restaurantId}/`);
  };

  return (
    <div className="relative h-dvh overflow-hidden bg-black text-white" data-testid="watch-feed">
      {/* Top: transparent, no bar. */}
      <div className={cn("pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-2.5 pt-[max(env(safe-area-inset-top),10px)]", SHADOW)}>
        <button type="button" onClick={close} aria-label={COPY.close[locale]} className="pointer-events-auto grid size-11 place-items-center" data-testid="inspo-close"><X className="size-6" /></button>
        <p className="font-display text-xl">Inspo <span className="ml-1 font-sans text-xs text-white/75">{active + 1}/{order.length}</span></p>
        <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? COPY.soundOn[locale] : COPY.soundOff[locale]} aria-pressed={!muted} className="pointer-events-auto grid size-11 place-items-center" data-testid="inspo-sound">
          {muted ? <VolumeX className="size-6" /> : <Volume2 className="size-6" />}
        </button>
      </div>

      <div className="no-scrollbar h-full snap-y snap-mandatory overflow-y-auto">
        {order.map((v, i) => {
          const place = restaurants.find((r) => r.id === v.restaurantId);
          const dish = dishById.get(v.dishId);
          const live = started && i === active;
          return (
            <section key={v.id} ref={(el) => { slides.current[i] = el; }} data-index={i} data-video={v.id} data-testid="watch-slide"
              className="relative h-full snap-start snap-always" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd(v)}>
              {live ? (
                <iframe src={embedUrl(v, { autoplay: true, muted })} title={`${PLATFORM_LABEL[v.platform]}: ${v.title}`} className="absolute inset-0 size-full border-0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen data-testid="watch-frame" />
              ) : (
                <>
                  <span className="absolute inset-0 opacity-85"><DishPoster dish={dish} /></span>
                  {!started && i === active && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/40 p-6 text-center">
                      <button type="button" onClick={() => setStarted(true)} className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-charcoal" data-testid="watch-start"><Play className="size-5 fill-charcoal" /> {COPY.start[locale]}</button>
                      <p className="max-w-xs text-xs text-white/85">{COPY.startNote[locale]}</p>
                    </div>
                  )}
                </>
              )}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/55 to-transparent" />
              <span className="absolute left-3.5 top-[max(calc(env(safe-area-inset-top)+3.5rem),4rem)] z-10 rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: PLATFORM_COLOR[v.platform] }}>{PLATFORM_LABEL[v.platform]}</span>

              {/* Place line: transparent, no box — the arrow opens the place. */}
              <div className={cn("absolute inset-x-3.5 bottom-[calc(env(safe-area-inset-bottom)+5.25rem)] z-10 space-y-1.5", SHADOW)}>
                <p className="flex items-center gap-2 text-[12.5px] text-white/85">
                  <span className="min-w-0 truncate">{v.creator ?? PLATFORM_LABEL[v.platform]} · {v.title}</span>
                  <a href={v.url} target="_blank" rel="noreferrer" className="shrink-0 underline underline-offset-2">{COPY.watchOn[locale]} {PLATFORM_LABEL[v.platform]}</a>
                </p>
                {place && (
                  <div className="flex items-center gap-2.5">
                    <span className="size-9 shrink-0 overflow-hidden rounded-full"><DishPoster dish={dish} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{place.name}</span>
                      <span className="block truncate text-[12.5px] text-white/80">{dish ? `${dish.nameVi} · ` : ""}{place.neighbourhood}</span>
                    </span>
                    <Link href={`/places/${place.id}/`} aria-label={`${COPY.openPlace[locale]}: ${place.name}`} className="grid size-11 shrink-0 place-items-center" data-testid="watch-place"><ArrowRight className="size-6" /></Link>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Bottom: icon-only menu, transparent, no background or rim. */}
      <nav aria-label="Main mobile" className={cn("absolute inset-x-0 bottom-0 z-20 flex items-center justify-around px-2 pb-[max(env(safe-area-inset-bottom),10px)] pt-1", SHADOW)} data-testid="inspo-nav">
        {nav.map((n) => {
          const Icon = NAV_ICONS[n.icon];
          const here = n.slot === "inspo";
          return (
            <Link key={n.slot} href={n.href} aria-label={loc(n.label, locale)} aria-current={here ? "page" : undefined} className={cn("grid size-11 place-items-center", here ? "text-white" : "text-white/70 hover:text-white")} data-testid={`inspo-tab-${n.slot}`}>
              {Icon && <Icon className={here ? "size-7" : "size-6"} />}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
