/**
 * S6-02 — converts a filled pilot research sheet into an enrichment batch in research-exchange/inbox/.
 *   npm run data:pilot-sheet -- research-exchange/incoming/S6-02-PILOT.filled.csv [--batch GPT-ENRICH-S6PILOT-001] [--agent chatgpt]
 * then the usual intake: npm run intake -- research-exchange/inbox/<batch>.json (dry run) → --apply.
 * Nothing is guessed: empty cells are left out; rows with problems are listed and skipped (never half-applied).
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseCsv } from "../src/lib/data/importer";
import { BatchSchema } from "../src/lib/data/exchange";
import { sheetToBatch, type SheetConversion } from "../src/lib/data/pilot-sheet";

const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const file = args.find((a) => a.endsWith(".csv"));
const opt = (k: string) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
if (!file) { console.error("usage: npm run data:pilot-sheet -- <filled.csv> [--batch GPT-ENRICH-S6PILOT-001] [--agent chatgpt]"); process.exit(2); }
const batchId = opt("--batch") ?? "GPT-ENRICH-S6PILOT-001";
const agent = (opt("--agent") ?? "chatgpt") as SheetConversion["batch"]["agent"];
const rows = parseCsv(readFileSync(path.resolve(file), "utf8").replace(/^﻿/, ""));
const { batch, problems } = sheetToBatch(rows, { batchId, agent });
const parsed = BatchSchema.safeParse(batch);
if (!parsed.success) { console.error(parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n")); process.exit(1); }
const out = path.join(root, "research-exchange/inbox", `${batchId}.json`);
writeFileSync(out, JSON.stringify(batch, null, 2) + "\n");
console.log(`✓ ${path.relative(root, out)} — ${batch.venues.length} venues from ${rows.length} rows`);
if (problems.length) console.log(`\n${problems.length} row problem(s) (skipped, nothing guessed):\n- ${problems.join("\n- ")}`);
console.log(`\nNext: npm run intake -- ${path.relative(root, out)}   (dry run, then --apply)`);
