/**
 * D143 — embedded food videos. We store only a link (platform + video id), the title as listed, the creator when
 * known, and which place/dish it shows. Nothing is downloaded or re-hosted: the platform's own player plays it, and
 * only after the visitor taps (or starts the Watch feed), because the players set their own cookies.
 */
import { z } from "zod";
import raw from "../../../data/videos.json";

export const PLATFORMS = ["youtube", "tiktok", "instagram"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const VideoSchema = z.object({
  id: z.string().regex(/^(yt|tt|ig)-[A-Za-z0-9_-]+$/),
  platform: z.enum(PLATFORMS),
  videoId: z.string().regex(/^[A-Za-z0-9_-]{5,40}$/),
  url: z.string().url().refine((u) => /^https:\/\/(www\.)?(youtube\.com|youtu\.be|tiktok\.com|instagram\.com)\//.test(u), "link must be the platform's own page"),
  title: z.string().min(3),
  creator: z.string().optional(),
  restaurantId: z.string().min(1),
  dishId: z.string().min(1),
  found: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Only with the creator's written permission may a video be featured. */
  permission: z.boolean(),
  featured: z.boolean().optional(),
}).refine((v) => !v.featured || v.permission, { message: "featured needs the creator's permission" });
export type Video = z.infer<typeof VideoSchema>;

export const VIDEOS: Video[] = z.object({ videos: z.array(VideoSchema) }).parse(raw).videos;

/** The platform's own embeddable player (YouTube's privacy-enhanced domain). */
export function embedUrl(v: Pick<Video, "platform" | "videoId">, opts: { autoplay?: boolean; muted?: boolean } = {}): string {
  const a = opts.autoplay ? 1 : 0;
  if (v.platform === "youtube") return `https://www.youtube-nocookie.com/embed/${v.videoId}?autoplay=${a}&mute=${opts.muted ? 1 : 0}&playsinline=1&rel=0&modestbranding=1`;
  if (v.platform === "tiktok") return `https://www.tiktok.com/player/v1/${v.videoId}?autoplay=${a}&music_info=1&description=1&rel=0&muted=${opts.muted ? 1 : 0}`;
  return `https://www.instagram.com/reel/${v.videoId}/embed`;
}

export const PLATFORM_LABEL: Record<Platform, string> = { youtube: "YouTube", tiktok: "TikTok", instagram: "Instagram" };

export const videosForDish = (dishId: string) => VIDEOS.filter((v) => v.dishId === dishId);
export const videosForPlace = (restaurantId: string) => VIDEOS.filter((v) => v.restaurantId === restaurantId);
