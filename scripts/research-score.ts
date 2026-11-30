/**
 * Sprint 5 stream E — score the pilot user-research sessions.
 *   npm run research:score [-- <dir>]   (default research/sessions/data)  →  docs/RESEARCH_RESULTS.md
 *
 * Reads every observation sheet (*.csv, columns as research/sessions/observation-template.csv), validates it strictly
 * and reports: the pilot gate (≥ 4 of 5 first-task participants choose a suitable place within 2:00 without opening
 * Maps), baseline vs day-10 per task, why people switched to Google Maps, and the most frequent confusions.
 * Quotes are never copied into the results (they stay in the git-ignored sheets).
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { parseCsv } from "../src/lib/data/importer";

export const GROUPS = ["office-worker", "expat", "visitor", "wellness", "operator"] as const;
export const ROUNDS = ["baseline", "day10"] as const;
export const TASKS = ["office-lunch", "vegan", "tourist", "near-me", "passport", "open"] as const;
export const MAPS_REASONS = ["price", "hours", "location", "photos", "reviews", "menu", "other"] as const;
/** Pilot gate (plan D91): ≥ 4 of 5 first-task participants, suitable, within 2:00, no Maps. */
export const GATE = { task: "office-lunch", maxSeconds: 120, minShare: 0.8, minParticipants: 5 } as const;

export interface Obs {
  file: string; participant: string; group: (typeof GROUPS)[number]; round: (typeof ROUNDS)[number]; task: (typeof TASKS)[number];
  language: "vi" | "en"; seconds: number | null; venue: string; suitable: boolean | null; suitableReason: string;
  mapsSwitches: number; mapsReasons: (typeof MAPS_REASONS)[number][]; gaveUp: boolean; confusions: string[];
}

const PERSONAL = /@|\+?\d[\d\s.-]{7,}\d/; // an email or a phone-number-like string must never be in a sheet

export function parseSheets(files: { name: string; text: string }[]): { rows: Obs[]; errors: string[] } {
  const rows: Obs[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const f of files) {
    parseCsv(f.text).forEach((r, i) => {
      const at = `${f.name}:${i + 2}`;
      const bad = (m: string) => errors.push(`${at} ${m}`);
      const oneOf = <T extends readonly string[]>(v: string, list: T, field: string) => { if (!list.includes(v)) { bad(`${field} "${v}" is not one of ${list.join("|")}`); return null; } return v as T[number]; };
      const yn = (v: string, field: string, optional = false): boolean | null => (v === "y" ? true : v === "n" ? false : (optional && v === "" ? null : (bad(`${field} must be y or n`), null)));
      const participant = (r.participant ?? "").trim();
      if (!/^[PO]\d{2}$/.test(participant)) bad(`participant "${participant}" must be a code like P07 or O02 — never a name`);
      for (const [k, v] of Object.entries(r)) if (!["seconds", "maps_switches", "choice_venue_id"].includes(k) && PERSONAL.test(v ?? "")) bad(`${k} looks like an email or phone number — remove personal data`);
      const group = oneOf((r.group ?? "").trim(), GROUPS, "group");
      const round = oneOf((r.round ?? "").trim(), ROUNDS, "round");
      const task = oneOf((r.task ?? "").trim(), TASKS, "task");
      const language = (r.language ?? "").trim();
      if (language !== "vi" && language !== "en") bad(`language must be vi or en`);
      const secRaw = (r.seconds ?? "").trim();
      const seconds = secRaw === "" ? null : Number(secRaw);
      if (seconds !== null && (!Number.isInteger(seconds) || seconds < 0)) bad(`seconds "${secRaw}" must be a whole number`);
      const suitable = yn((r.suitable ?? "").trim(), "suitable", true);
      const gaveUp = yn((r.gave_up ?? "").trim(), "gave_up") ?? false;
      const sw = Number((r.maps_switches ?? "0").trim() || "0");
      if (!Number.isInteger(sw) || sw < 0) bad(`maps_switches must be a whole number`);
      const reasons = (r.maps_reason ?? "").split(";").map((x) => x.trim()).filter(Boolean);
      for (const x of reasons) oneOf(x, MAPS_REASONS, "maps_reason");
      if (reasons.length > sw) bad(`maps_reason lists ${reasons.length} reasons for ${sw} switches`);
      if (task === GATE.task && !gaveUp && (seconds === null || suitable === null)) bad(`${GATE.task} needs seconds and suitable (or gave_up = y)`);
      const key = `${participant}|${round}|${task}`;
      if (seen.has(key) && task !== "open") bad(`duplicate row for ${participant} / ${round} / ${task}`);
      seen.add(key);
      if (group && round && task && (language === "vi" || language === "en"))
        rows.push({ file: f.name, participant, group, round, task, language, seconds: Number.isFinite(seconds) ? seconds : null, venue: (r.choice_venue_id ?? "").trim(),
          suitable, suitableReason: (r.suitable_reason ?? "").trim(), mapsSwitches: Number.isInteger(sw) ? sw : 0, mapsReasons: reasons as Obs["mapsReasons"], gaveUp,
          confusions: (r.confusions ?? "").split(";").map((x) => x.trim().toLowerCase()).filter(Boolean) });
    });
  }
  return { rows, errors };
}

const median = (xs: number[]) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** A first-task attempt counts for the gate only if suitable, not given up, no Maps switch and within 2:00. */
export const passesGate = (o: Obs) => o.task === GATE.task && o.suitable === true && !o.gaveUp && o.mapsSwitches === 0 && o.seconds !== null && o.seconds <= GATE.maxSeconds;

export function score(rows: Obs[]) {
  const gateRound = rows.some((o) => o.round === "day10" && o.task === GATE.task) ? "day10" : "baseline";
  const first = rows.filter((o) => o.round === gateRound && o.task === GATE.task && o.group !== "operator");
  const passed = first.filter(passesGate).length;
  const gate = {
    round: gateRound, participants: first.length, passed,
    verdict: first.length < GATE.minParticipants ? "not enough sessions" : passed / first.length >= GATE.minShare ? "met" : "not met",
    official: gateRound === "day10",
  };
  const perTask = TASKS.filter((t) => t !== "open").map((t) => ({
    task: t,
    rounds: ROUNDS.map((rd) => {
      const xs = rows.filter((o) => o.task === t && o.round === rd && o.group !== "operator"); // operators: separate track
      const done = xs.filter((o) => !o.gaveUp && o.seconds !== null);
      const judged = xs.filter((o) => o.suitable !== null);
      return { round: rd, n: xs.length, medianSeconds: median(done.map((o) => o.seconds!)), suitable: judged.length ? judged.filter((o) => o.suitable).length / judged.length : null,
        gaveUp: xs.length ? xs.filter((o) => o.gaveUp).length / xs.length : null, mapsPerAttempt: xs.length ? xs.reduce((a, o) => a + o.mapsSwitches, 0) / xs.length : null };
    }),
  }));
  const reasons = Object.fromEntries(MAPS_REASONS.map((r) => [r, rows.reduce((a, o) => a + o.mapsReasons.filter((x) => x === r).length, 0)])) as Record<string, number>;
  const unexplained = rows.reduce((a, o) => a + Math.max(0, o.mapsSwitches - o.mapsReasons.length), 0);
  const confusions = TASKS.map((t) => {
    const c = new Map<string, number>();
    for (const o of rows.filter((x) => x.task === t)) for (const k of o.confusions) c.set(k, (c.get(k) ?? 0) + 1);
    return { task: t, top: [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8) };
  }).filter((x) => x.top.length);
  return { participants: new Set(rows.map((o) => o.participant)).size, rows: rows.length, gate, perTask, reasons, unexplained, confusions };
}

export function render(s: ReturnType<typeof score>, errors: string[], source: string): string {
  const pct = (x: number | null) => (x === null ? "—" : `${Math.round(x * 100)} %`);
  const sec = (x: number | null) => (x === null ? "—" : `${Math.floor(x / 60)}:${String(Math.round(x % 60)).padStart(2, "0")}`);
  const g = s.gate;
  const out = [
    "# Pilot user research — results",
    "",
    `_Generated by \`npm run research:score\` from \`${source}\` (Sprint 5 stream E). Do not edit by hand. Quotes stay in the git-ignored sheets._`,
    "",
    `Sessions: **${s.participants}** participants, ${s.rows} task rows.`,
    "",
    "## Pilot gate",
    "",
    `> ≥ 4 of 5 first-task participants pick a suitable place within 2:00 without opening Maps (task \`${GATE.task}\`, operators excluded).`,
    "",
    s.rows === 0 ? "_No sessions recorded yet._"
      : `**${g.verdict === "met" ? "✅ met" : g.verdict === "not met" ? "❌ not met" : "⏳ not enough sessions"}** — ${g.passed} of ${g.participants} in the **${g.round}** round${g.official ? "" : " (baseline only — the gate is judged on the day-10 round)"}.`,
    "",
    "## Per task — baseline vs day 10",
    "",
    "| Task | Round | n | Median time | Suitable | Gave up | Maps switches / attempt |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: |",
    ...s.perTask.flatMap((t) => t.rounds.filter((r) => r.n).map((r) => `| ${t.task} | ${r.round} | ${r.n} | ${sec(r.medianSeconds)} | ${pct(r.suitable)} | ${pct(r.gaveUp)} | ${r.mapsPerAttempt === null ? "—" : r.mapsPerAttempt.toFixed(2)} |`)),
    "",
    "## Why people switched to Google Maps",
    "",
    "| Reason | Switches |",
    "| --- | ---: |",
    ...Object.entries(s.reasons).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`),
    ...(s.unexplained ? [`| (no reason recorded) | ${s.unexplained} |`] : []),
    "",
    "## Most frequent confusions",
    "",
    ...(s.confusions.length ? s.confusions.flatMap((c) => [`**${c.task}:** ${c.top.map(([k, n]) => `${k} (${n})`).join(" · ")}`, ""]) : ["_None recorded._", ""]),
  ];
  if (errors.length) out.push("## Sheet errors (fix and re-run)", "", ...errors.map((e) => `- ${e}`), "");
  return out.join("\n");
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const root = path.resolve(__dirname, "..");
  const dir = path.resolve(root, process.argv[2] ?? "research/sessions/data");
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".csv")).sort().map((f) => ({ name: f, text: readFileSync(path.join(dir, f), "utf8") })) : [];
  const { rows, errors } = parseSheets(files);
  const s = score(rows);
  writeFileSync(path.join(root, "docs/RESEARCH_RESULTS.md"), render(s, errors, path.relative(root, dir)));
  console.log(`${errors.length ? "✗" : "✓"} ${files.length} sheets · ${s.participants} participants · gate: ${s.rows ? `${s.gate.verdict} (${s.gate.passed}/${s.gate.participants}, ${s.gate.round})` : "no sessions yet"}${errors.length ? ` · ${errors.length} sheet errors — see docs/RESEARCH_RESULTS.md` : ""}`);
  if (errors.length) process.exit(1);
}
