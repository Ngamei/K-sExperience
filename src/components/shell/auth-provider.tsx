"use client";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getSupabase, supabaseEnabled } from "@/lib/supabase/client";
import { loadAccountPassport, loadProfile, syncPassportDiff, writeAccountPassport, type Profile } from "@/lib/supabase/passport";
import { mergeAllPassports, type Passports } from "@/lib/passport/model";
import { loadMembership } from "@/lib/supabase/membership";
import type { Tier } from "@/lib/membership/plans";
import { allPassportsOf, useUser } from "@/lib/store/user";
import { createSyncQueue } from "@/lib/passport/sync-queue";

type Status = "disabled" | "loading" | "guest" | "signed-in";
interface AuthCtx {
  status: Status;
  user: User | null;
  profile: Profile | null;
  /** Customer membership tier (signed-in only; null while unknown or for guests). An entitlement, not a permission. */
  membership: Tier | null;
  /** Re-download this account's Passport into the device (after the device data was cleared). Never deletes account data. */
  reloadFromAccount: () => Promise<void>;
  migration: { state: "idle" | "running" | "failed"; error: string | null; retry: () => void };
  refreshProfile: () => Promise<void>;
  /** Re-read the membership tier (e.g. after claiming a Founding Member place). */
  refreshMembership: () => Promise<void>;
  signOut: () => Promise<void>;
}
const Ctx = createContext<AuthCtx>({
  status: "disabled", user: null, profile: null, membership: null, reloadFromAccount: async () => {},
  migration: { state: "idle", error: null, retry: () => {} },
  refreshProfile: async () => {}, refreshMembership: async () => {}, signOut: async () => {},
});
export const useAuth = () => useContext(Ctx);

const samePassports = (a: Passports, b: Passports) => JSON.stringify(a) === JSON.stringify(b);

/** B2: the device's one sync queue and the account it currently syncs for (module scope: one per browser tab). */
let activeQueue: ReturnType<typeof createSyncQueue<Passports>> | null = null;
let activeUserId: string | null = null;
function setActiveUser(id: string | null) { activeUserId = id; }
function getQueue(sb: SupabaseClient) {
  if (!activeQueue) {
    activeQueue = createSyncQueue<Passports>({
      send: (prev, next) => { if (!activeUserId) throw new Error("not signed in"); return syncPassportDiff(sb, activeUserId, prev, next); },
      snapshot: () => allPassportsOf(useUser.getState()),
      equal: samePassports,
      onState: (state, error) => useUser.getState().setSync(state === "error" ? "error" : state === "idle" ? "idle" : "saving", state === "error" ? error ?? null : null),
    });
  }
  return activeQueue;
}

/**
 * Guest-first accounts. On sign-in, guest progress on this device is merged into the account
 * (no duplicates) and written to the database; only after that succeeds does the device data become
 * the account's. Afterwards every change is synced as a diff. Sign-out clears personal data from the device.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const sb = getSupabase();
  const [status, setStatus] = useState<Status>(supabaseEnabled ? "loading" : "disabled");
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [membership, setMembership] = useState<Tier | null>(null);
  const [migration, setMigration] = useState<{ state: "idle" | "running" | "failed"; error: string | null }>({ state: "idle", error: null });
  // B2 (tech-debt P0 #2): every sign-in / account switch / sign-out starts a new generation. Work started for an
  // older generation (a slow adoption, a late sync) can finish, but never writes into the current session.
  const generation = useRef(0);

  const adopt = useCallback(async (u: User) => {
    if (!sb) return;
    const gen = ++generation.current;
    setActiveUser(u.id);
    getQueue(sb).reset(null); // no syncing until this account's state is confirmed
    const stale = () => gen !== generation.current;
    setMigration({ state: "running", error: null });
    try {
      const st = useUser.getState();
      const account = await loadAccountPassport(sb, u.id);
      if (stale()) return;
      // Guest data (owner null) or this user's cached data is merged; another user's cached data is never merged.
      const local = st.ownerId === null || st.ownerId === u.id ? allPassportsOf(st) : null;
      const merged = local ? mergeAllPassports(account, local) : account;
      if (!samePassports(merged, account)) await writeAccountPassport(sb, u.id, merged);
      if (stale()) return; // another account signed in meanwhile: never put this account's data on the device
      // Changes made on this device while the adoption was running are kept (merged in), then synced by the queue.
      const now = useUser.getState();
      const during = now.ownerId === null || now.ownerId === u.id ? allPassportsOf(now) : null;
      const device = during ? mergeAllPassports(merged, during) : merged;
      useUser.getState().loadPassport(u.id, device); // device data now belongs to the account
      getQueue(sb).reset(merged);                  // the server holds `merged`
      if (!samePassports(device, merged)) getQueue(sb).request();
      setMigration({ state: "idle", error: null });
      const [prof, mem] = await Promise.all([loadProfile(sb, u.id).catch(() => null), loadMembership(sb, u.id).catch(() => null)]);
      if (stale()) return;
      setProfile(prof);
      setMembership(mem);
    } catch (e) {
      if (!stale()) setMigration({ state: "failed", error: (e as Error).message }); // guest data kept untouched
    }
  }, [sb]);

  useEffect(() => {
    if (!sb) return;
    let current: string | null = null;
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      setStatus(u ? "signed-in" : "guest");
      if (u && u.id !== current) { current = u.id; setTimeout(() => adopt(u), 0); }
      if (!u && current) {
        current = null; generation.current++; setActiveUser(null); getQueue(sb).reset(null);
        setProfile(null); setMembership(null);
        useUser.getState().clearPersonal(); // never leave a previous user's data on the device
      }
      if (!u && event === "INITIAL_SESSION" && useUser.getState().ownerId) useUser.getState().clearPersonal(); // stale account cache, session expired
    });
    return () => sub.subscription.unsubscribe();
  }, [sb, adopt]);

  // Diff sync for signed-in users: every local change goes through the serialised, retrying queue (B2).
  useEffect(() => {
    if (!sb) return;
    return useUser.subscribe((s, prev) => {
      if (!user || s.ownerId !== user.id || activeUserId !== user.id) return;
      // Only Passport data changes start a sync — not the sync status itself (no self-triggered loops).
      if (samePassports(allPassportsOf(s), allPassportsOf(prev))) return;
      getQueue(sb).request();
    });
  }, [sb, user]);

  const value: AuthCtx = {
    status, user, profile, membership,
    reloadFromAccount: async () => { if (user) await adopt(user); },
    migration: { ...migration, retry: () => { if (user) adopt(user); } },
    refreshProfile: async () => { if (sb && user) setProfile(await loadProfile(sb, user.id)); },
    refreshMembership: async () => { if (sb && user) setMembership(await loadMembership(sb, user.id).catch(() => null)); },
    signOut: async () => {
      if (!sb) return;
      await getQueue(sb).flush().catch(() => {}); // send pending changes first (best effort)
      generation.current++; setActiveUser(null); getQueue(sb).reset(null);
      await sb.auth.signOut();
      useUser.getState().clearPersonal();
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/**
 * "Retry" banner after a sync error: re-sends the whole passport (idempotent upserts), then the queue continues
 * from that confirmed state — and sends any deletes still pending through the normal diff.
 */
export async function forceResync(userId: string) {
  const sb = getSupabase();
  if (!sb) return;
  const snapshot = allPassportsOf(useUser.getState());
  await writeAccountPassport(sb, userId, snapshot);
  useUser.getState().setSync("idle");
  if (activeQueue) { const prev = activeQueue.confirmed; if (prev) { await syncPassportDiff(sb, userId, prev, snapshot); } activeQueue.reset(snapshot); }
}
