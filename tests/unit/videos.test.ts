/** D143 — embedded videos: every entry points at a real place and dish we list, and players are the platforms' own. */
import { describe, expect, it } from "vitest";
import { getFoodData } from "@/lib/data/catalogue";
import { VIDEOS, VideoSchema, embedUrl, videosForDish } from "@/lib/media/videos";

describe("videos (D143)", () => {
  const food = getFoodData();
  it("every video names a real, open place we list and a dish that place serves", () => {
    const places = new Map(food.restaurants.filter((r) => !r.isSample && !r.closure).map((r) => [r.id, r]));
    for (const v of VIDEOS) {
      expect(places.has(v.restaurantId), `${v.id}: ${v.restaurantId}`).toBe(true);
      expect(food.links.some((l) => l.restaurantId === v.restaurantId && l.dishId === v.dishId), `${v.id}: ${v.dishId}`).toBe(true);
    }
  });
  it("ids are unique and the link matches the platform and video id", () => {
    expect(new Set(VIDEOS.map((v) => v.id)).size).toBe(VIDEOS.length);
    for (const v of VIDEOS) {
      expect(v.url).toContain(v.videoId);
      expect(v.url).toMatch(v.platform === "youtube" ? /youtube\.com|youtu\.be/ : v.platform === "tiktok" ? /tiktok\.com/ : /instagram\.com/);
    }
  });
  it("a video can be featured only with the creator's permission", () => {
    const base = VIDEOS[0];
    expect(VideoSchema.safeParse({ ...base, featured: true, permission: false }).success).toBe(false);
    expect(VideoSchema.safeParse({ ...base, featured: true, permission: true }).success).toBe(true);
  });
  it("embeds use the platforms' own players (YouTube privacy-enhanced)", () => {
    expect(embedUrl({ platform: "youtube", videoId: "abc12" }, { autoplay: true, muted: true })).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/abc12\?autoplay=1&mute=1/);
    expect(embedUrl({ platform: "tiktok", videoId: "123456" })).toMatch(/^https:\/\/www\.tiktok\.com\/player\/v1\/123456\?autoplay=0/);
    expect(videosForDish("pho-sai-gon").length).toBeGreaterThan(0);
  });
});
