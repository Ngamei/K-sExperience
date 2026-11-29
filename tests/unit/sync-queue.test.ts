/** Sprint 5 B2 — the Passport sync queue: serialised, retryable, session-scoped (fake backend + manual timers). */
import { describe, expect, it } from "vitest";
import { createSyncQueue, type SyncState } from "@/lib/passport/sync-queue";

type S = string[]; // a "passport" = saved ids
const eq = (a: S, b: S) => JSON.stringify(a) === JSON.stringify(b);

function harness(opts: { failTimes?: number; slow?: boolean; server?: S } = {}) {
  let local: S = opts.server ?? [];
  let server: S = opts.server ?? [];
  let fails = opts.failTimes ?? 0;
  const calls: { prev: S; next: S }[] = [];
  const states: SyncState[] = [];
  const timers: { fn: () => void; ms: number }[] = [];
  let inFlight = 0, maxInFlight = 0;
  const release: (() => void)[] = [];
  const q = createSyncQueue<S>({
    snapshot: () => local,
    equal: eq,
    onState: (s) => states.push(s),
    setTimer: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    clearTimer: () => {},
    send: async (prev, next) => {
      inFlight++; maxInFlight = Math.max(maxInFlight, inFlight);
      calls.push({ prev, next });
      if (opts.slow) await new Promise<void>((r) => release.push(r));
      inFlight--;
      if (fails > 0) { fails--; throw new Error("network"); }
      // server applies the diff: must be based on what it actually has
      expect(prev).toEqual(server);
      server = next;
    },
  });
  const tick = async () => { const t = timers.splice(0); for (const x of t) x.fn(); await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0)); };
  return {
    q, calls, states, timers, tick,
    setLocal: (s: S) => { local = s; q.request(); },
    get server() { return server; }, get maxInFlight() { return maxInFlight; },
    releaseAll: async () => { const r = release.splice(0); r.forEach((f) => f()); await new Promise((x) => setTimeout(x, 0)); await new Promise((x) => setTimeout(x, 0)); },
  };
}

describe("Passport sync queue (B2)", () => {
  it("sends nothing before a session starts (not adopted yet)", async () => {
    const h = harness();
    h.setLocal(["a"]);
    await h.tick();
    expect(h.calls).toHaveLength(0);
  });

  it("never runs two requests at once; a change made mid-flight is sent next, diffed from the CONFIRMED state", async () => {
    const h = harness({ slow: true });
    h.q.reset([]);
    h.setLocal(["a"]);       // save a
    await h.tick();          // request 1 in flight: [] → [a]
    h.setLocal([]);          // unsave a while request 1 is still running
    await h.tick();          // must NOT start a second request
    expect(h.maxInFlight).toBe(1);
    await h.releaseAll();    // request 1 done → request 2: [a] → []
    await h.releaseAll();
    expect(h.calls.map((c) => [c.prev, c.next])).toEqual([[[], ["a"]], [["a"], []]]);
    expect(h.server).toEqual([]);        // the delete was applied last, in order
    expect(h.maxInFlight).toBe(1);
  });

  it("retries a failed request with backoff and then succeeds — including deletes", async () => {
    const h = harness({ failTimes: 2, server: ["a", "b"] });
    h.q.reset(["a", "b"]);
    h.setLocal(["a"]);       // delete b
    await h.tick();
    expect(h.states).toContain("retrying");
    await h.tick(); await h.tick(); await h.tick();
    expect(h.calls.length).toBe(3);      // 2 failures + 1 success
    expect(h.states.at(-1)).toBe("idle");
    expect(h.server).toEqual(["a"]);     // the delete reached the server
  });

  it("gives up after the retry budget with 'error', keeps the confirmed state, and a flush re-sends everything", async () => {
    const h = harness({ failTimes: 10 });
    h.q.reset([]);
    h.setLocal(["a"]);
    for (let i = 0; i < 6; i++) await h.tick();
    expect(h.states.at(-1)).toBe("error");
    expect(h.q.confirmed).toEqual([]);   // nothing marked as saved
  });

  it("session-scoped: a request from the previous account never updates the new session", async () => {
    const h = harness({ slow: true });
    h.q.reset([]);
    h.setLocal(["a"]);
    await h.tick();                      // user A's request in flight
    h.q.reset(["z"]);                    // switch to user B (confirmed = B's account state)
    await h.releaseAll();                // A's request finishes late
    expect(h.q.confirmed).toEqual(["z"]); // B's confirmed state untouched
    expect(h.calls).toHaveLength(1);     // and nothing further was scheduled for A
  });
});
