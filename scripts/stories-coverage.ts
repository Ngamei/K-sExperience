/**
 * D209 — story coverage. `npm run stories:coverage` → docs/stories/COVERAGE.md + docs/stories/coverage.json
 *
 * Reads every user story in docs/stories/ (a `### <ID> · title` heading followed by a ```yaml block, see
 * docs/stories/README.md), checks that it is well-formed, and reports five SEPARATE verification levels:
 *
 *   1. implemented    — from the story's own `implemented:` field (yes / partial / no), set by a person.
 *   2. test linked    — computed: a `tests:` reference that resolves to a real test title, or a test that names the
 *                       story ID (e.g. "[US-9.3]") in its title.
 *   3. automated pass — computed ONLY from test-run results (reports/test-results/*.json, written by the Vitest and
 *                       Playwright JSON reporters). No results → "not run". A link alone never counts as passing.
 *   4. manual QA      — from `manual_qa:` (a dated record of who checked it and the evidence), set by a person.
 *   5. production     — from `production:` (a dated record of a check on the live site), set by a person.
 *
 * Levels 4 and 5 are never inferred from tests. Exit code 1 when a story is malformed or a reference is broken.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

export const IMPLEMENTED = ["yes", "partial", "no"] as const;
export const REQUIREMENT = ["approved", "proposed"] as const;
/** Priority and release phase (D210). `unset` until the PO decides; a proposal lives in RELEASE_SCOPE.md. */
export const PRIORITY = ["must", "should", "could", "unset"] as const;
export const PHASE = ["released", "mvp", "phase-2", "later", "unset"] as const;
const ID_RE = /^(US-\d+\.\d+|[A-Z]{2,5}(-[A-Z0-9]{2,8})?-\d{1,3}(\.\d+)?)$/; // US-9.3 · CX-NEAR-03 · PF-SEC-01
/** A manual record: "2026-12-08 · who · evidence" (date first, then at least who and what). */
const RECORD_RE = /^\d{4}-\d{2}-\d{2}\s*·\s*[^·]+·\s*.+$/;

export interface TestRef { file: string; title: string }
export interface Story {
  id: string; title: string; source: string; role: string; requirement: string; implemented: string;
  flows: string[]; canvas: string[]; rules: string[]; decisions: string[]; tests: TestRef[];
  manual_qa: string; production: string;
  /** D210 optional fields; missing lists are empty, missing priority / phase are "unset". */
  priority: string; phase: string; preconditions: string[]; permissions: string[]; depends_on: string[]; error_cases: string[];
  /** Acceptance-criteria bullets under "Acceptance criteria:" (used for the manual QA checklist). */
  criteria: string[];
}
export interface TestResult { file: string; title: string; status: "passed" | "failed" | "skipped" }
export interface Results { runs: { name: string; startedAt: string | null }[]; tests: TestResult[] }
export type AutoStatus = "passed" | "failed" | "partly run" | "not run" | "no tests";
export interface StoryCoverage {
  id: string; title: string; source: string; requirement: string; implemented: string;
  linked: { ref: string; via: "tests field" | "story ID in title"; found: boolean }[];
  testLinked: boolean; automated: AutoStatus; manualQa: string | null; production: string | null;
  priority: string; phase: string;
}

// ------------------------------------------------------------------------------------------------- parsing
function parseYaml(block: string): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  let listKey: string | null = null;
  for (const raw of block.split("\n")) {
    const line = raw.replace(/\s+#.*$/, "").trimEnd();
    if (!line.trim()) continue;
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) { (out[listKey] as string[]).push(item[1].trim()); continue; }
    const kv = line.match(/^([a-z_]+):\s*(.*)$/);
    if (!kv) throw new Error(`cannot read line "${line}"`);
    const [, k, v] = kv;
    if (v === "") { out[k] = []; listKey = k; continue; }
    listKey = null;
    out[k] = v.startsWith("[") && v.endsWith("]") ? v.slice(1, -1).split(",").map((x) => x.trim()).filter(Boolean) : v.trim();
  }
  return out;
}

export function parseStories(files: { name: string; text: string }[]): { stories: Story[]; errors: string[] } {
  const stories: Story[] = [];
  const errors: string[] = [];
  for (const f of files) {
    const re = /^### (\S+) · (.+)\n+```yaml\n([\s\S]*?)\n```([\s\S]*?)(?=^#{1,3} |(?![\s\S]))/gm;
    for (const m of f.text.matchAll(re)) {
      const [, id, title, block, body] = m;
      const at = `${f.name} ${id}`;
      let y: Record<string, string | string[]>;
      try { y = parseYaml(block); } catch (e) { errors.push(`${at}: ${(e as Error).message}`); continue; }
      const s = (k: string) => (typeof y[k] === "string" ? (y[k] as string) : "");
      const l = (k: string) => (Array.isArray(y[k]) ? (y[k] as string[]) : y[k] ? [y[k] as string] : []);
      if (s("id") !== id) errors.push(`${at}: yaml id "${s("id")}" does not match the heading`);
      if (!ID_RE.test(id)) errors.push(`${at}: "${id}" is not a valid story ID`);
      if (!(REQUIREMENT as readonly string[]).includes(s("requirement"))) errors.push(`${at}: requirement must be ${REQUIREMENT.join(" | ")}`);
      if (!(IMPLEMENTED as readonly string[]).includes(s("implemented"))) errors.push(`${at}: implemented must be ${IMPLEMENTED.join(" | ")}`);
      if (s("requirement") === "proposed" && s("implemented") !== "no") errors.push(`${at}: a proposed requirement cannot be implemented — approve it first`);
      for (const k of ["manual_qa", "production"]) {
        const v = s(k);
        if (v !== "none" && !RECORD_RE.test(v)) errors.push(`${at}: ${k} must be "none" or "YYYY-MM-DD · who · evidence"`);
      }
      if (!s("role")) errors.push(`${at}: role is missing`);
      const priority = s("priority") || "unset", phase = s("phase") || "unset";
      if (!(PRIORITY as readonly string[]).includes(priority)) errors.push(`${at}: priority must be ${PRIORITY.join(" | ")}`);
      if (!(PHASE as readonly string[]).includes(phase)) errors.push(`${at}: phase must be ${PHASE.join(" | ")}`);
      if (phase === "released" && s("implemented") === "no") errors.push(`${at}: phase "released" needs implemented yes or partial`);
      if (s("implemented") === "yes" && phase !== "released" && phase !== "unset") errors.push(`${at}: an implemented story is phase "released"`);
      const tests: TestRef[] = [];
      for (const t of l("tests")) {
        const [file, title] = t.split(" :: ");
        if (!file || !title) errors.push(`${at}: test reference "${t}" must be "path/to/file :: part of the test title"`);
        else tests.push({ file: file.trim(), title: title.trim() });
      }
      stories.push({ id, title: title.trim(), source: f.name, role: s("role"), requirement: s("requirement"), implemented: s("implemented"),
        flows: l("flows"), canvas: l("canvas"), rules: l("rules"), decisions: l("decisions"), tests, manual_qa: s("manual_qa"), production: s("production"),
        priority, phase, preconditions: l("preconditions"), permissions: l("permissions"), depends_on: l("depends_on"), error_cases: l("error_cases"),
        criteria: acceptanceCriteria(body ?? "") });
    }
  }
  const seen = new Map<string, string>();
  const ids = new Set(stories.map((x) => x.id));
  for (const st of stories) for (const d of st.depends_on) if (!ids.has(d)) errors.push(`${st.source} ${st.id}: depends on unknown story ${d}`);
  for (const st of stories) {
    if (seen.has(st.id)) errors.push(`${st.source} ${st.id}: duplicate ID (also in ${seen.get(st.id)})`);
    seen.set(st.id, st.source);
  }
  return { stories, errors };
}

/** The bullets under "Acceptance criteria:" in a story's body. */
export function acceptanceCriteria(body: string): string[] {
  const lines = body.split("\n");
  const start = lines.findIndex((x) => /^Acceptance criteria/i.test(x.trim()));
  if (start < 0) return [];
  const out: string[] = [];
  for (const x of lines.slice(start + 1)) {
    if (/^\s*-\s+/.test(x)) out.push(x.replace(/^\s*-\s+/, "").trim());
    else if (x.trim() && out.length) break;
  }
  return out;
}
/** A story's criteria are in Given / When / Then form when every bullet has a "Then". */
export const isGwt = (s: Story) => s.criteria.length > 0 && s.criteria.every((c) => /\bThen\b/.test(c));

/** Rule IDs (first column of BUSINESS_RULES.md tables) and open-decision IDs (OPEN_DECISIONS.md). */
export const tableIds = (text: string, prefix: string) => new Set([...text.matchAll(new RegExp(`^\\| (${prefix}-[A-Z0-9-]+) \\|`, "gm"))].map((m) => m[1]));

export function checkReferences(stories: Story[], ruleIds: Set<string>, decisionIds: Set<string>): string[] {
  const errors: string[] = [];
  for (const s of stories) {
    for (const r of s.rules) if (!ruleIds.has(r)) errors.push(`${s.source} ${s.id}: unknown rule ${r}`);
    for (const d of s.decisions) if (/^OD-/.test(d) && !decisionIds.has(d)) errors.push(`${s.source} ${s.id}: unknown open decision ${d}`);
  }
  return errors;
}

// ------------------------------------------------------------------------------------------------- results
/** Vitest JSON reporter → flat results (file relative to the repo). */
export function readVitest(json: { startTime?: number; testResults?: { name: string; assertionResults: { fullName: string; status: string }[] }[] }, root: string): Results {
  const tests: TestResult[] = [];
  for (const f of json.testResults ?? []) for (const a of f.assertionResults ?? []) {
    tests.push({ file: path.relative(root, f.name), title: a.fullName, status: a.status === "passed" ? "passed" : a.status === "failed" ? "failed" : "skipped" });
  }
  return { runs: [{ name: "vitest", startedAt: json.startTime ? new Date(json.startTime).toISOString() : null }], tests };
}

type PwSuite = { title: string; file?: string; specs?: { title: string; file: string; tests: { status: string }[] }[]; suites?: PwSuite[] };
/** Playwright JSON reporter → flat results; every project (desktop, mobile…) counts. */
export function readPlaywright(json: { config?: { rootDir?: string }; suites?: PwSuite[]; stats?: { startTime?: string } }, root: string, name: string): Results {
  const tests: TestResult[] = [];
  const base = json.config?.rootDir ?? root;
  const walk = (s: PwSuite, prefix: string[]) => {
    const titles = s.file && s.title === s.file ? prefix : [...prefix, s.title].filter(Boolean);
    for (const sp of s.specs ?? []) for (const t of sp.tests) {
      const status = t.status === "expected" || t.status === "flaky" ? "passed" : t.status === "unexpected" ? "failed" : "skipped";
      tests.push({ file: path.relative(root, path.join(base, sp.file)), title: [...titles, sp.title].join(" › "), status });
    }
    for (const c of s.suites ?? []) walk(c, titles);
  };
  for (const s of json.suites ?? []) walk(s, []);
  return { runs: [{ name, startedAt: json.stats?.startTime ?? null }], tests };
}

// ------------------------------------------------------------------------------------------------- coverage
export function coverage(stories: Story[], testFiles: Map<string, string>, results: Results): { rows: StoryCoverage[]; errors: string[] } {
  const errors: string[] = [];
  const rows = stories.map((s): StoryCoverage => {
    const linked: StoryCoverage["linked"] = [];
    const matches: TestResult[][] = [];
    for (const t of s.tests) {
      const text = testFiles.get(t.file);
      const found = text !== undefined && text.includes(t.title);
      if (!found) errors.push(`${s.source} ${s.id}: test "${t.file} :: ${t.title}" not found`);
      linked.push({ ref: `${t.file} :: ${t.title}`, via: "tests field", found });
      if (found) matches.push(results.tests.filter((r) => r.file === t.file && r.title.includes(t.title)));
    }
    const tag = new RegExp(`\\[${s.id.replace(/\./g, "\\.")}\\]`);
    for (const [file, text] of testFiles) if (tag.test(text)) {
      linked.push({ ref: `${file} :: [${s.id}]`, via: "story ID in title", found: true });
      matches.push(results.tests.filter((r) => r.file === file && tag.test(r.title)));
    }
    const testLinked = linked.some((x) => x.found);
    let automated: AutoStatus = "no tests";
    if (testLinked) {
      const ran = matches.map((m) => m.filter((r) => r.status !== "skipped"));
      if (ran.some((m) => m.some((r) => r.status === "failed"))) automated = "failed";
      else if (ran.every((m) => m.length > 0)) automated = "passed";
      else if (ran.some((m) => m.length > 0)) automated = "partly run";
      else automated = "not run";
    }
    return { id: s.id, title: s.title, source: s.source, requirement: s.requirement, implemented: s.implemented, linked, testLinked, automated,
      manualQa: s.manual_qa === "none" ? null : s.manual_qa, production: s.production === "none" ? null : s.production, priority: s.priority, phase: s.phase };
  });
  return { rows, errors };
}

const idKey = (id: string) => id.split(/[-.]/).map((p) => (/^\d+$/.test(p) ? p.padStart(4, "0") : p)).join("-");

export function render(rows: StoryCoverage[], results: Results, errors: string[], stories: Story[] = []): string {
  const n = rows.length;
  const count = (f: (r: StoryCoverage) => boolean) => rows.filter(f).length;
  const runs = results.runs.length ? results.runs.map((r) => `${r.name} ${r.startedAt ?? "(time unknown)"}`).join(" · ") : "none found in reports/test-results/";
  const out = [
    "# Story coverage", "",
    "_Generated by `npm run stories:coverage` (D209). Do not edit by hand. The five levels are separate: a linked test is not a passed test, and a passed test is not manual QA or production verification._", "",
    `Test results read: ${runs}`, "",
    "| Level | Stories | Source |", "| --- | --- | --- |",
    `| Stories | ${n} (approved ${count((r) => r.requirement === "approved")}, proposed ${count((r) => r.requirement === "proposed")}) | docs/stories/**/*.md |`,
    `| 1 · Implemented | yes ${count((r) => r.implemented === "yes")} · partial ${count((r) => r.implemented === "partial")} · no ${count((r) => r.implemented === "no")} | story field, set by a person |`,
    `| 2 · Test linked | ${count((r) => r.testLinked)} of ${n} | computed from test files |`,
    `| 3 · Automated test passed | passed ${count((r) => r.automated === "passed")} · failed ${count((r) => r.automated === "failed")} · partly run ${count((r) => r.automated === "partly run")} · not run ${count((r) => r.automated === "not run")} | computed from test results only |`,
    `| 4 · Manual QA verified | ${count((r) => r.manualQa !== null)} of ${n} | story field, dated record |`,
    `| 5 · Production verified | ${count((r) => r.production !== null)} of ${n} | story field, dated record |`, "",
  ];
  if (stories.length) {
    const has = (f: (s: Story) => boolean) => `${stories.filter(f).length} of ${stories.length}`;
    out.push("## Story completeness (D210)", "", "How much of the full story format is filled in. Priority and phase stay `unset` until the PO decides (proposal: RELEASE_SCOPE.md).", "",
      "| Field | Filled |", "| --- | --- |",
      `| Acceptance criteria | ${has((s) => s.criteria.length > 0)} |`,
      `| … all in Given / When / Then | ${has(isGwt)} |`,
      `| Preconditions | ${has((s) => s.preconditions.length > 0)} |`,
      `| Permissions | ${has((s) => s.permissions.length > 0)} |`,
      `| Error cases | ${has((s) => s.error_cases.length > 0)} |`,
      `| Dependencies | ${has((s) => s.depends_on.length > 0)} |`,
      `| Priority set | ${has((s) => s.priority !== "unset")} |`,
      `| Phase | ${PHASE.map((p) => `${p} ${stories.filter((s) => s.phase === p).length}`).join(" · ")} |`, "");
  }
  const gaps = rows.filter((r) => r.implemented !== "no" && !r.testLinked).sort((a, b) => idKey(a.id).localeCompare(idKey(b.id)));
  out.push("## Built but no linked test", "", gaps.length ? gaps.map((r) => `- ${r.id} · ${r.title} (${r.source})`).join("\n") : "None.", "");
  out.push("## All stories", "", "| Story | Requirement | Phase | 1 Implemented | 2 Test linked | 3 Automated | 4 Manual QA | 5 Production | File |", "| --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of [...rows].sort((a, b) => idKey(a.id).localeCompare(idKey(b.id)))) {
    out.push(`| ${r.id} | ${r.requirement} | ${r.phase} | ${r.implemented} | ${r.testLinked ? `yes (${r.linked.filter((x) => x.found).length})` : "no"} | ${r.automated} | ${r.manualQa ?? "—"} | ${r.production ?? "—"} | ${r.source} |`);
  }
  out.push("");
  if (errors.length) out.push("## Errors (fix and re-run)", "", ...errors.map((e) => `- ${e}`), "");
  return out.join("\n");
}

/** Manual QA checklist (D210): every built story's acceptance criteria as steps, with its current level-4 record. */
export function renderChecklist(stories: Story[]): string {
  const built = stories.filter((s) => s.implemented !== "no").sort((a, b) => idKey(a.id).localeCompare(idKey(b.id)));
  const out = [
    "# Manual QA checklist", "",
    "_Generated by `npm run stories:coverage` from the acceptance criteria of every built story (D210). Do not edit here: test with [MANUAL_QA_TEMPLATE.md](MANUAL_QA_TEMPLATE.md), then record the result in the story’s `manual_qa:` field (`YYYY-MM-DD · who · evidence`)._", "",
    `${built.length} built stories · ${built.filter((s) => s.manual_qa !== "none").length} manually verified`, "",
  ];
  for (const s of built) {
    out.push(`## ${s.id} · ${s.title}`, "", `Role: ${s.role} · implemented: ${s.implemented} · file: ${s.source} · manual QA: ${s.manual_qa === "none" ? "not yet" : s.manual_qa}`, "");
    if (s.preconditions.length) out.push("Before you start:", ...s.preconditions.map((p) => `- ${p}`), "");
    out.push(...(s.criteria.length ? s.criteria.map((c) => `- [ ] ${c}`) : ["- [ ] (no acceptance criteria written yet)"]), "");
  }
  return out.join("\n");
}

// ------------------------------------------------------------------------------------------------- files
const GENERATED_OR_EXAMPLES = new Set(["COVERAGE.md", "README.md", "MANUAL_QA_CHECKLIST.md", "MANUAL_QA_TEMPLATE.md"]);
/** Story files: every .md under docs/stories except COVERAGE.md and READMEs (they hold format examples, not stories). */
export function storyFiles(dir: string): { name: string; text: string }[] {
  const out: { name: string; text: string }[] = [];
  const walk = (d: string) => {
    for (const e of readdirSync(d).sort()) {
      const p = path.join(d, e);
      if (statSync(p).isDirectory()) walk(p);
      else if (e.endsWith(".md") && !GENERATED_OR_EXAMPLES.has(e)) out.push({ name: path.relative(dir, p), text: readFileSync(p, "utf8") });
    }
  };
  walk(dir);
  return out;
}
const TEST_DIRS = ["tests", "e2e", "e2e-auth", "e2e-modules"];
export function testFileMap(root: string): Map<string, string> {
  const m = new Map<string, string>();
  const walk = (d: string) => {
    if (!existsSync(d)) return;
    for (const e of readdirSync(d)) {
      const p = path.join(d, e);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(test|spec)\.ts$/.test(e)) m.set(path.relative(root, p), readFileSync(p, "utf8"));
    }
  };
  for (const t of TEST_DIRS) walk(path.join(root, t));
  return m;
}
export function readResults(dir: string, root: string): Results {
  const all: Results = { runs: [], tests: [] };
  if (!existsSync(dir)) return all;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
    const json = JSON.parse(readFileSync(path.join(dir, f), "utf8"));
    const r = "testResults" in json ? readVitest(json, root) : readPlaywright(json, root, f.replace(/\.json$/, ""));
    all.runs.push(...r.runs); all.tests.push(...r.tests);
  }
  return all;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const root = path.resolve(__dirname, "..");
  const dir = path.join(root, "docs/stories");
  const { stories, errors } = parseStories(storyFiles(dir));
  errors.push(...checkReferences(stories, tableIds(readFileSync(path.join(dir, "BUSINESS_RULES.md"), "utf8"), "BR"), tableIds(readFileSync(path.join(dir, "OPEN_DECISIONS.md"), "utf8"), "OD")));
  const results = readResults(path.join(root, "reports/test-results"), root);
  const cov = coverage(stories, testFileMap(root), results);
  errors.push(...cov.errors);
  writeFileSync(path.join(dir, "COVERAGE.md"), render(cov.rows, results, errors, stories));
  writeFileSync(path.join(dir, "qa/MANUAL_QA_CHECKLIST.md"), renderChecklist(stories));
  writeFileSync(path.join(dir, "coverage.json"), JSON.stringify({ runs: results.runs, stories: cov.rows.map(({ linked, ...r }) => ({ ...r, tests: linked.filter((x) => x.found).map((x) => x.ref) })), errors }, null, 1) + "\n");
  const c = (f: (r: StoryCoverage) => boolean) => cov.rows.filter(f).length;
  console.log(`${errors.length ? "✗" : "✓"} ${stories.length} stories · implemented ${c((r) => r.implemented !== "no")} · test linked ${c((r) => r.testLinked)} · automated passed ${c((r) => r.automated === "passed")} · manual QA ${c((r) => r.manualQa !== null)} · production ${c((r) => r.production !== null)}${errors.length ? ` · ${errors.length} errors — see docs/stories/COVERAGE.md` : ""}`);
  if (errors.length) process.exit(1);
}
