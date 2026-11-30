/**
 * Brings admin-hub work back into the repository (D111).
 *   NEXT_PUBLIC_SUPABASE_URL=… NEXT_PUBLIC_SUPABASE_ANON_KEY=… npm run db:pull            write the overlay + canonical files
 *   … npm run db:pull -- --check                                                            report only (exit 1 when out of sync)
 *
 * Reads the live public catalogue (anon key, RLS-visible data only), diffs it against the repository and stores every
 * added or changed dish, establishment and dish link — and every deleted link — in data/source/admin-hub.json. The
 * overlay is then applied to data/vietnamese-dishes.json, data/hcmc-restaurants.json and data/dish-restaurant-mapping.json
 * (the builders re-apply it on every rebuild). `pulledAt` is the database server's time minus a margin, taken BEFORE the
 * read, so scripts/db-deploy.sh can refuse to seed while newer admin-hub changes exist.
 *
 * Next: npm run db:seed-sql, the data:* reports, npm run qa, then a PR (see research-exchange/README.md).
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { fetchSupabaseFood } from "../src/lib/supabase/food";
import { AdminHubOverlaySchema, applyOverlay, diffLiveAgainstRepo, foldIntoOverlay, overlayProblems, type FoodRecords } from "../src/lib/data/admin-hub";
import { pointInGeometry, type GeoJsonGeometry } from "../src/lib/geo/geo";

const root = path.resolve(__dirname, "..");
const read = (p: string) => JSON.parse(readFileSync(path.join(root, p), "utf8"));
const write = (p: string, v: unknown) => writeFileSync(path.join(root, p), JSON.stringify(v, null, 2) + "\n");
const check = process.argv.includes("--check");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) { console.error("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (the public values from .env.local / Vercel)"); process.exit(2); }

(async () => {
  // 1. Server time first (Date header of the REST endpoint), minus a margin for clock skew: a change in the margin is
  //    both read now and flagged again by the deploy guard (harmless: pull again).
  const res = await fetch(`${url}/rest/v1/`, { method: "HEAD", headers: { apikey: key } });
  const serverNow = Date.parse(res.headers.get("date") ?? "");
  if (!Number.isFinite(serverNow)) throw new Error("could not read the database server time (no Date header)");
  const pulledAt = new Date(serverNow - 60_000).toISOString();

  // 2. Live catalogue (public view) vs repository (sample rows never reach the database).
  const live = await fetchSupabaseFood(createClient(url, key, { auth: { persistSession: false } }));
  const dishesFile = read("data/vietnamese-dishes.json");
  const restaurantsFile = read("data/hcmc-restaurants.json");
  const mappingFile = read("data/dish-restaurant-mapping.json");
  const repo: FoodRecords = { dishes: dishesFile.dishes, restaurants: restaurantsFile.restaurants, links: mappingFile.links };
  const changes = diffLiveAgainstRepo(repo, { dishes: live.dishes, restaurants: live.restaurants, links: live.links });

  const overlayPath = "data/source/admin-hub.json";
  const before = AdminHubOverlaySchema.parse(read(overlayPath));
  const { overlay, unsupported } = foldIntoOverlay(before, changes, { dishes: live.dishes, restaurants: live.restaurants, links: live.links }, pulledAt);

  console.log(`Live vs repository: ${changes.length} difference(s)`);
  for (const c of changes) console.log(`  ${c.action.padEnd(7)} ${c.kind.padEnd(5)} ${c.key}${c.fields.length ? ` (${c.fields.join(", ")})` : ""}`);
  for (const c of unsupported) console.log(`  ✗ cannot pull: ${c.kind} ${c.key} was ${c.action} in the database — a person must decide (restore it in the admin hub, or remove it from the repository)`);

  // 3. Sanity: every overlay venue inside HCMC, every overlay link pointing at known records.
  const hcmc: GeoJsonGeometry[] = read("data/hcmc-boundary.geojson").features.map((f: { geometry: GeoJsonGeometry }) => f.geometry);
  const problems = [
    ...overlayProblems(overlay, repo),
    ...overlay.restaurants.filter((r) => !hcmc.some((g) => pointInGeometry(r.coordinates, g))).map((r) => `admin-hub venue ${r.id}: coordinates outside Ho Chi Minh City`),
  ];
  problems.forEach((p) => console.log(`  ✗ ${p}`));

  if (check) {
    const inSync = changes.length === 0;
    console.log(inSync ? "✓ repository matches the live database" : "✗ the live database has admin-hub changes that are not in the repository — run npm run db:pull");
    process.exit(inSync ? 0 : 1);
  }
  if (unsupported.length || problems.length) { console.log("Nothing written: resolve the items above, then pull again."); process.exit(1); }

  // 4. Write the overlay and apply it to the canonical files.
  write(overlayPath, overlay);
  const merged = applyOverlay(repo, overlay);
  write("data/vietnamese-dishes.json", { ...dishesFile, metadata: { ...dishesFile.metadata, recordCount: merged.dishes.length }, dishes: merged.dishes });
  write("data/hcmc-restaurants.json", { ...restaurantsFile, restaurants: merged.restaurants });
  write("data/dish-restaurant-mapping.json", { ...mappingFile, links: merged.links });
  console.log(`✓ ${overlayPath}: pulledAt ${pulledAt} · ${overlay.dishes.length} dishes, ${overlay.restaurants.length} establishments, ${overlay.links.length} links, ${overlay.removedLinks.length} removed links`);
  console.log("Next: npm run db:seed-sql && the data:* reports, npm run qa, then open a PR.");
})().catch((e) => { console.error(e); process.exit(1); });
