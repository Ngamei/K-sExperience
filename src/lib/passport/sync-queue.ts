/**
 * Sprint 5 B2 (tech-debt P0 #2) — serialised, retryable Passport sync for signed-in users.
 *
 *  · One request in flight at a time. Changes made while a request runs are sent next, diffed from the last state
 *    the server CONFIRMED — never from a snapshot that is still in flight, so requests cannot race or apply out of
 *    order (e.g. save then unsave).
 *  · A failed request (upserts and deletes alike) is retried with backoff; the queue then reports "error" and waits
 *    for the next change or an explicit retry. Nothing is dropped: the next attempt re-diffs from the confirmed state.
 *  · Session-scoped: reset() starts a new session (sign-in / account switch / sign-out). A request from an older
 *    session can finish, but its result never updates the new session's state and it schedules nothing further.
 * Pure (no React, no Supabase): `send`, `snapshot` and the timer are injected, so it is unit-tested with fakes.
 */
export type SyncState = "idle" | "saving" | "retrying" | "error";

export interface SyncQueueOptions<S> {
  /** Push the change from `prev` (server-confirmed) to `next`. Throws on failure. */
  send: (prev: S, next: S) => Promise<void>;
  /** The current local state to sync. */
  snapshot: () => S;
  equal: (a: S, b: S) => boolean;
  onState?: (state: SyncState, error?: string) => void;
  debounceMs?: number;
  retryDelaysMs?: number[];
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (h: unknown) => void;
}

export function createSyncQueue<S>(o: SyncQueueOptions<S>) {
  const setT = o.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clearT = o.clearTimer ?? ((h) => clearTimeout(h as ReturnType<typeof setTimeout>));
  const delays = o.retryDelaysMs ?? [1000, 3000, 10000];
  let session = 0;
  let confirmed: S | null = null;
  let running = false;
  let dirty = false;
  let timer: unknown = null;

  const set = (s: SyncState, e?: string) => o.onState?.(s, e);

  async function drain(mySession: number) {
    if (running) { dirty = true; return; }
    running = true;
    try {
      for (;;) {
        dirty = false;
        if (mySession !== session || confirmed === null) return;
        const prev = confirmed;
        const next = o.snapshot();
        if (o.equal(prev, next)) { set("idle"); return; }
        set("saving");
        let attempt = 0;
        for (;;) {
          try {
            await o.send(prev, next);
            break;
          } catch (e) {
            if (mySession !== session) return;
            if (attempt >= delays.length) { set("error", (e as Error).message); return; }
            set("retrying", (e as Error).message);
            await new Promise<void>((r) => { setT(r, delays[attempt]); });
            attempt++;
            if (mySession !== session) return;
          }
        }
        if (mySession !== session) return; // an old session's request finished: do not touch the new session
        confirmed = next;
        if (!dirty && o.equal(next, o.snapshot())) { set("idle"); return; }
      }
    } finally {
      if (mySession === session) running = false;
    }
  }

  return {
    /** Start a session with the server-confirmed state (null = no session: signed out / not adopted yet). */
    reset(confirmedState: S | null) {
      session++;
      confirmed = confirmedState;
      running = false;
      dirty = false;
      if (timer) { clearT(timer); timer = null; }
    },
    /** A local change happened: sync it after the debounce. */
    request() {
      if (confirmed === null) return;
      if (timer) clearT(timer);
      const s = session;
      timer = setT(() => { timer = null; void drain(s); }, o.debounceMs ?? 400);
    },
    /** Sync now (Retry button, or before sign-out). Resolves when the queue is drained. */
    flush(): Promise<void> {
      if (timer) { clearT(timer); timer = null; }
      return drain(session);
    },
    get confirmed() { return confirmed; },
    get busy() { return running; },
  };
}
