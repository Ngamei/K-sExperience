/** D112 — admin hub → repository sync: diff, overlay fold, overlay application. */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AdminHubOverlaySchema, EMPTY_OVERLAY, applyOverlay, diffLiveAgainstRepo, foldIntoOverlay, linkKey, overlayProblems, type FoodRecords } from "@/lib/data/admin-hub";
import { fromRows, toDishRow, toDishSourceRows, toLinkRow, toOriginRows, toPhotoRows, toRestaurantRow, toRestaurantSourceRows } from "@/lib/data/db-rows";
import dishesFile from "@data/vietnamese-dishes.json";
import restaurantsFile from "@data/hcmc-restaurants.json";
import mappingFile from "@data/dish-restaurant-mapping.json";
import type { Dish, DishRestaurantLink, Restaurant } from "@/lib/data/schema";

const repo: FoodRecords = {
  dishes: (dishesFile as unknown as { dishes: Dish[] }).dishes,
  restaurants: (restaurantsFile as unknown as { restaurants: Restaurant[] }).restaurants,
  links: (mappingFile as unknown as { links: DishRestaurantLink[] }).links,
};
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
/** What the database would return for the repository: a round trip through the row mapping (as the seed + live read do). */
function roundTrip(food: FoodRecords): FoodRecords {
  const live = fromRows({
    regions: [], provinces: [], dishes: food.dishes.map(toDishRow), origins: food.dishes.flatMap(toOriginRows), photos: food.dishes.flatMap(toPhotoRows),
    dishSources: food.dishes.flatMap(toDishSourceRows), restaurants: food.restaurants.map(toRestaurantRow), restaurantSources: food.restaurants.flatMap(toRestaurantSourceRows),
    links: food.links.filter((l) => l.status !== "candidate").map(toLinkRow),
  });
  return { dishes: live.dishes, restaurants: live.restaurants, links: live.links };
}

describe("D112 · diffLiveAgainstRepo", () => {
  it("the repository round-tripped through the database rows has no differences", () => {
    expect(diffLiveAgainstRepo(repo, roundTrip(repo))).toEqual([]);
  });
  it("detects what an editor does in the admin hub: new dish, photo, Maps link, new venue, new link, deleted link", () => {
    const live = clone(roundTrip(repo));
    const dish = { ...clone(live.dishes[0]), id: "mon-moi-admin", nameVi: "Món mới admin", photos: [] };
    live.dishes.push(dish);
    live.dishes[1].photos = [...live.dishes[1].photos, { url: "https://example.supabase.co/storage/v1/object/public/dish-photos/x/1.jpg", credit: "PO", license: "CC BY 4.0" }];
    live.restaurants[0].googleMapsUrl = "https://maps.app.goo.gl/AbCdEf123";
    const venue = { ...clone(live.restaurants[1]), id: "quan-moi-admin", name: "Quán mới" };
    live.restaurants.push(venue);
    live.links.push({ dishId: dish.id, restaurantId: venue.id, status: "source-listed", isSample: false, menuEvidence: { type: "published-source", note: "Google Maps listing name", url: "https://maps.app.goo.gl/AbCdEf123" }, lastVerified: "2026-11-30" });
    const gone = live.links.shift()!;
    const changes = diffLiveAgainstRepo(repo, live);
    expect(changes).toEqual(expect.arrayContaining([
      { kind: "dish", key: "mon-moi-admin", action: "added", fields: [] },
      { kind: "dish", key: live.dishes[1].id, action: "changed", fields: ["photos"] },
      { kind: "venue", key: live.restaurants[0].id, action: "changed", fields: ["google_maps_url"] },
      { kind: "venue", key: "quan-moi-admin", action: "added", fields: [] },
      { kind: "link", key: "mon-moi-admin@quan-moi-admin", action: "added", fields: [] },
      { kind: "link", key: linkKey(gone), action: "removed", fields: [] },
    ]));
    expect(changes).toHaveLength(6);
  });
  it("source rows in another order are not a change (the database returns them unordered)", () => {
    const live = clone(roundTrip(repo));
    const v = live.restaurants.find((r) => r.sources.length > 1)!;
    v.sources.reverse();
    const d = live.dishes.find((x) => x.sources.length > 1);
    d?.sources.reverse();
    expect(diffLiveAgainstRepo(repo, live)).toEqual([]);
  });
  it("repository candidate links are not removals (the public read cannot see them)", () => {
    const withCandidate = { ...repo, links: [...repo.links, { ...clone(repo.links[0]), restaurantId: repo.restaurants[5].id, status: "candidate" as const }] };
    expect(diffLiveAgainstRepo(withCandidate, roundTrip(repo))).toEqual([]);
  });
});

describe("D112 · overlay", () => {
  it("folds added/changed records whole and records removed links; a removed venue needs a person", () => {
    const live = clone(roundTrip(repo));
    live.restaurants[0].googleMapsUrl = "https://maps.app.goo.gl/AbCdEf123";
    const gone = live.links.shift()!;
    const removedVenue = live.restaurants.pop()!;
    const { overlay, unsupported } = foldIntoOverlay(EMPTY_OVERLAY, diffLiveAgainstRepo(repo, live), live, "2026-11-30T12:00:00.000Z");
    expect(overlay.pulledAt).toBe("2026-11-30T12:00:00.000Z");
    expect(overlay.restaurants.map((r) => r.id)).toEqual([live.restaurants[0].id]);
    expect(overlay.removedLinks).toContain(linkKey(gone));
    expect(unsupported.map((c) => c.key)).toContain(removedVenue.id);
    expect(AdminHubOverlaySchema.safeParse(overlay).success).toBe(true);
  });
  it("applying the overlay brings the repository level with the database (and is idempotent)", () => {
    const live = clone(roundTrip(repo));
    live.restaurants[2].googleMapsUrl = "https://maps.app.goo.gl/Zz9";
    live.links.push({ ...clone(live.links[0]), restaurantId: live.restaurants[3].id });
    const gone = live.links.shift()!;
    const { overlay } = foldIntoOverlay(EMPTY_OVERLAY, diffLiveAgainstRepo(repo, live), live, "2026-11-30T12:00:00.000Z");
    const once = applyOverlay(repo, overlay);
    expect(diffLiveAgainstRepo(once, live)).toEqual([]);
    expect(once.links.some((l) => linkKey(l) === linkKey(gone))).toBe(false);
    expect(applyOverlay(once, overlay)).toEqual(once);
  });
  it("flags overlay links to unknown dishes or establishments", () => {
    const bad = { ...EMPTY_OVERLAY, links: [{ ...clone(repo.links[0]), dishId: "no-such-dish" }] };
    expect(overlayProblems(bad, repo)).toEqual([expect.stringContaining("unknown dish")]);
  });
  it("the committed overlay file is valid and already applied to the canonical files", () => {
    const file = AdminHubOverlaySchema.parse(JSON.parse(readFileSync(path.resolve(__dirname, "../../data/source/admin-hub.json"), "utf8")));
    expect(diffLiveAgainstRepo(repo, roundTrip(applyOverlay(repo, file)))).toEqual([]);
    expect(overlayProblems(file, repo)).toEqual([]);
  });
});
