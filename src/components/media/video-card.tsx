"use client";
/**
 * D143 — one embedded video. Before the tap: our own poster (the dish photo or our illustration) with the platform's
 * name and a play button — no request to the platform. After the tap: the platform's own player, with a link to the
 * original and the creator. We never crop or cover the player.
 */
import { ExternalLink, Play } from "lucide-react";
import { useState } from "react";
import { embedUrl, PLATFORM_LABEL, type Video } from "@/lib/media/videos";
import { useT } from "@/lib/i18n/use-t";
import { cn } from "@/lib/utils";

const COPY = {
  play: { en: "Play video from", vi: "Phát video từ" },
  watchOn: { en: "Watch on", vi: "Xem trên" },
} as const;

export const PLATFORM_COLOR = { youtube: "#CC0000", tiktok: "#000000", instagram: "#C13584" } as const;

export function VideoCard({ v, poster, className, caption = true }: { v: Video; poster: React.ReactNode; className?: string; caption?: boolean }) {
  const { locale } = useT();
  const [playing, setPlaying] = useState(false);
  const label = PLATFORM_LABEL[v.platform];
  return (
    <article className={cn("flex min-w-0 flex-col gap-1.5", className)} data-testid="video-card" data-platform={v.platform} data-video={v.id}>
      <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-charcoal">
        {playing ? (
          <iframe src={embedUrl(v, { autoplay: true })} title={`${label}: ${v.title}`} className="size-full border-0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen data-testid="video-frame" />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 text-left" aria-label={`${COPY.play[locale]} ${label}: ${v.title}`} data-testid="video-play">
            <span className="absolute inset-0">{poster}</span>
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30" />
            <span className="absolute left-2.5 top-2.5 rounded-full px-2 py-0.5 text-[11px] font-semibold text-white" style={{ background: PLATFORM_COLOR[v.platform] }}>{label}</span>
            <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-lg transition-transform group-hover:scale-105"><Play className="ml-0.5 size-6 fill-charcoal text-charcoal" /></span>
            <span className="absolute inset-x-2.5 bottom-2.5 line-clamp-3 text-[12px] font-medium leading-snug text-white">{v.title}</span>
          </button>
        )}
      </div>
      {caption && (
        <p className="flex min-w-0 items-center justify-between gap-2 text-[12px]">
          <span className="truncate font-medium text-charcoal">{v.creator ?? label}</span>
          <a href={v.url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 text-forest hover:underline" data-testid="video-original">{COPY.watchOn[locale]} {label} <ExternalLink className="size-3" /></a>
        </p>
      )}
    </article>
  );
}
