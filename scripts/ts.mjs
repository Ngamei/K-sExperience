#!/usr/bin/env node
/**
 * Runs a TypeScript script: `node scripts/ts.mjs scripts/foo.ts [args…]` (used by every npm script).
 *
 * Sprint 5 B7 — why not the `tsx` command: its CLI always opens an IPC socket under the temp directory, and in
 * sandboxes where that directory is not writable (the production QA environment) it hangs instead of running.
 * Node's own loader (`node --import tsx`) needs no socket; it only needs tsx's compile cache, so when the temp
 * directory is not writable the cache is switched off (TSX_DISABLE_CACHE=1) and the script runs, a little slower.
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

let env = process.env;
try {
  rmSync(mkdtempSync(path.join(os.tmpdir(), "ks-ts-")), { recursive: true, force: true });
} catch {
  env = { ...env, TSX_DISABLE_CACHE: "1" };
}
const r = spawnSync(process.execPath, ["--import", "tsx", ...process.argv.slice(2)], { stdio: "inherit", env });
process.exit(r.status ?? 1);
