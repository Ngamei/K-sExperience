/**
 * D109 deploy guard: prints READ-ONLY SQL that lists admin-hub changes newer than the repository's last pull
 * (data/source/admin-hub.json → pulledAt). Run by scripts/db-deploy.sh BEFORE migrations and seed: if the database
 * holds such changes, the seed would overwrite them, so the deploy stops and asks for `npm run db:pull`.
 * Output: one line "ADMIN GUARD PASS" or "ADMIN GUARD FAIL <n>: <table> <key> <action> <time>; …".
 *   node scripts/ts.mjs scripts/print-admin-guard-sql.ts [pulledAt]
 */
import { readFileSync } from "node:fs";
import path from "node:path";

/** Content tables the seed rewrites and the admin hub can edit (audit trigger: changed_by = the signed-in editor). */
export const GUARDED_TABLES = ["dishes", "dish_origins", "dish_photos", "restaurants", "dish_restaurant_links", "experience_items", "offerings", "establishment_experiences"];

const root = path.resolve(__dirname, "..");
const pulledAt = process.argv[2] ?? JSON.parse(readFileSync(path.join(root, "data/source/admin-hub.json"), "utf8")).pulledAt;
if (typeof pulledAt !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(pulledAt) || !Number.isFinite(Date.parse(pulledAt))) {
  console.error("data/source/admin-hub.json has no valid pulledAt — run npm run db:pull");
  process.exit(1);
}
const tables = GUARDED_TABLES.map((t) => `'${t}'`).join(", ");
console.log(`-- admin-hub deploy guard (read-only): changes by signed-in editors after ${pulledAt}
with c as (
  select table_name, row_key, action, changed_at from content_audit
  where changed_by is not null and changed_at > '${pulledAt}'::timestamptz and table_name in (${tables})
  order by changed_at
)
select case when count(*) = 0 then 'ADMIN GUARD PASS'
  else 'ADMIN GUARD FAIL ' || count(*) || ': ' || string_agg(table_name || ' ' || row_key || ' ' || action || ' ' || to_char(changed_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), '; ') end
from c;`);
