/**
 * Attach curated dish photos (data/source/dish-photos.json) to existing dishes in data/vietnamese-dishes.json.
 *   npm run data:dish-photos            (add --dry-run to report only)
 *
 * Non-destructive: only dishes WITHOUT photos receive the curated set; existing photos, ids and every other field are
 * untouched; unknown dish ids fail the run. Self-hosted files (url starting with "/") must exist under public/.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { attachDishPhotos } from "../src/lib/data/dish-photos";

const root = path.resolve(__dirname, "..");
const dryRun = process.argv.includes("--dry-run");
const dishesPath = path.join(root, "data/vietnamese-dishes.json");
const catalogue = JSON.parse(readFileSync(dishesPath, "utf8"));
const curated = JSON.parse(readFileSync(path.join(root, "data/source/dish-photos.json"), "utf8")).photos;
const { dishes, added, unknown, missingFiles } = attachDishPhotos(catalogue.dishes, curated, (url) => existsSync(path.join(root, "public", url)));
if (unknown.length || missingFiles.length) {
  for (const id of unknown) console.error(`✗ unknown dish id: ${id}`);
  for (const f of missingFiles) console.error(`✗ missing file: public${f}`);
  process.exit(1);
}
for (const id of added) console.log(`+ photo: ${id}`);
const withPhoto = dishes.filter((d: { photos?: unknown[] }) => d.photos?.length).length;
console.log(`${added.length} dishes gained a photo; ${withPhoto}/${dishes.length} dishes now have one${dryRun ? " (dry run, nothing written)" : ""}`);
if (!dryRun && added.length) writeFileSync(dishesPath, JSON.stringify({ ...catalogue, dishes }, null, 2) + "\n");
