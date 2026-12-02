import { getFoodData } from "@/lib/data/catalogue";

/** D182 — the th food dataset (see src/app/data/food.json/route.ts). Real venues only. */
export const dynamic = "force-static";

export function GET() {
  const data = getFoodData("th");
  return Response.json({ ...data, restaurants: data.restaurants.filter((r) => !r.isSample), links: data.links.filter((l) => !l.isSample) });
}
