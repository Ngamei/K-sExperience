"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import type { Dish } from "@/lib/data/schema";
import type { Video } from "@/lib/media/videos";
import { useT } from "@/lib/i18n/use-t";
import { useFoodData } from "@/components/food/food-data";
import { sized } from "@/components/food/dish-image";
import { DishArt } from "@/components/food/dish-art";
import { cn } from "@/lib/utils";
import { VideoCard } from "./video-card";

const COPY = {
  title: { en: "Videos", vi: "Video" },
  note: { en: "Played from YouTube, TikTok and Instagram — not checked by K's Experience", vi: "Phát từ YouTube, TikTok và Instagram — K's Experience chưa kiểm tra" },
  feed: { en: "Watch in the feed", vi: "Xem dạng lướt" },
  at: { en: "at", vi: "tại" },
} as const;

/** Our own poster for a video: the dish's licensed photo, else our illustration (never the platform's thumbnail). */
export function DishPoster({ dish }: { dish?: Dish }) {
  const [failed, setFailed] = useState(false);
  if (!dish) return <span className="block size-full bg-[#3C3A35]" />;
  const p = dish.photos[0];
  // eslint-disable-next-line @next/next/no-img-element -- licensed Commons photo; static export has no image optimizer
  if (p && !failed) return <img src={sized(p.url, 480)} alt="" className="size-full object-cover" loading="lazy" onError={() => setFailed(true)} />;
  return <span className="flex size-full items-center justify-center bg-[#F3EEE2]"><DishArt type={dish.dishType} category={dish.category} size={96} /></span>;
}

export function VideosPanel({ videos, className, showPlace = false, testid = "videos-panel" }: { videos: Video[]; className?: string; showPlace?: boolean; testid?: string }) {
  const { locale } = useT();
  const { dishById, restaurants } = useFoodData();
  if (!videos.length) return null;
  return (
    <section className={cn("rounded-3xl border border-line/80 bg-paper p-4 md:p-5", className)} data-testid={testid}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="font-display text-2xl text-forest">{COPY.title[locale]}</h2>
        <Link href={`/watch/?v=${encodeURIComponent(videos[0].id)}`} className="inline-flex items-center gap-1 text-sm font-medium text-forest hover:underline" data-testid="videos-open-feed">{COPY.feed[locale]} <ArrowRight className="size-4" /></Link>
      </div>
      <div className="no-scrollbar -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
        {videos.map((v) => {
          const place = showPlace ? restaurants.find((r) => r.id === v.restaurantId) : undefined;
          return (
            <div key={v.id} className="w-40 shrink-0 snap-start sm:w-44">
              <VideoCard v={v} poster={<DishPoster dish={dishById.get(v.dishId)} />} />
              {place && <Link href={`/places/${place.id}/`} className="mt-0.5 block truncate text-[12px] text-muted hover:text-forest" data-testid="video-place">{COPY.at[locale]} {place.name}</Link>}
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[11px] text-muted/80">{COPY.note[locale]}</p>
    </section>
  );
}
