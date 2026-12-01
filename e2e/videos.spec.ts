/** D143 — embedded videos: nothing loads from the platform until the tap; the feed links each video to its place. */
import { expect, test } from "@playwright/test";

const stubPlayers = async (page: import("@playwright/test").Page, hits: string[]) =>
  page.route(/youtube-nocookie\.com|tiktok\.com\/player|instagram\.com\/reel/, (r) => { hits.push(r.request().url()); return r.fulfill({ status: 200, contentType: "text/html", body: "<p>player</p>" }); });

test("dish page: Videos panel, player loads only after the tap", async ({ page }) => {
  const hits: string[] = [];
  await stubPlayers(page, hits);
  await page.goto("/dishes/pho-sai-gon/");
  const panel = page.getByTestId("videos-panel");
  await expect(panel).toBeVisible();
  const card = panel.getByTestId("video-card").first();
  await expect(card.getByTestId("video-frame")).toHaveCount(0);
  expect(hits).toHaveLength(0);
  await expect(card.getByTestId("video-original")).toHaveAttribute("href", /^https:\/\/www\.youtube\.com\//);
  await expect(panel.getByTestId("video-place").first()).toContainText("Phở Hòa Pasteur");
  await card.getByTestId("video-play").click();
  await expect(card.getByTestId("video-frame")).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]+\?autoplay=1/);
});

test("place page shows its own videos", async ({ page }) => {
  await page.goto("/places/banh-mi-huynh-hoa/");
  const panel = page.getByTestId("place-videos");
  await expect(panel).toBeVisible();
  expect(await panel.getByTestId("video-card").count()).toBeGreaterThanOrEqual(2);
  await expect(panel.locator('[data-platform="tiktok"]')).toHaveCount(1);
});

test("Watch feed: starts on tap, one player at a time, place bar opens the restaurant", async ({ page }) => {
  const hits: string[] = [];
  await stubPlayers(page, hits);
  await page.goto("/watch/?v=yt-nvjRGbZypGM");
  const first = page.getByTestId("watch-slide").first();
  await expect(first).toHaveAttribute("data-video", "yt-nvjRGbZypGM");
  await expect(page.getByTestId("watch-frame")).toHaveCount(0);
  await first.getByTestId("watch-start").click();
  await expect(page.getByTestId("watch-frame")).toHaveCount(1);
  await expect(page.getByTestId("watch-frame")).toHaveAttribute("src", /mute=1/);
  await expect(first.getByTestId("watch-place")).toHaveAttribute("href", "/places/banh-mi-huynh-hoa/");
  await first.getByTestId("watch-place").click();
  await expect(page).toHaveURL(/\/places\/banh-mi-huynh-hoa\/$/);
});
