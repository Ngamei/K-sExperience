"use client";
/**
 * Partner Portal shell + gate (D99). /partner is restricted to signed-in accounts with a verified contact (email, and
 * phone when partner_settings.require_phone_verification is on). Partner access never grants Admin access: the Admin
 * gate reads user_roles only. Everything here is a convenience — RLS + the 0020 functions are the security boundary.
 */
import Link from "next/link";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Store } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { getSupabase, supabaseEnabled } from "@/lib/supabase/client";
import { useAuth } from "@/components/shell/auth-provider";
import { AuthPanel } from "@/components/auth/auth-forms";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/use-t";
import { partnerDict, type PartnerStrings } from "@/lib/i18n/partner-dict";
import { contactStatus } from "@/lib/partner/api";
import { partnerErrorCode } from "@/lib/partner/content";
import { normalizePhone } from "@/lib/auth/methods";

export const field = "h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-forest/40";
export const label = "mb-1.5 block text-sm font-medium";
export const card = "rounded-3xl border border-line/80 bg-paper p-5";

export function usePartnerStrings() { const { locale } = useT(); return partnerDict(locale); }

export function errorText(s: PartnerStrings, e: unknown): string {
  const { code } = partnerErrorCode(e instanceof Error ? e.message : String(e));
  return s.errors[code] ?? s.errors.unknown;
}

export function PartnerShell({ title, children, back }: { title: string; children: React.ReactNode; back?: { href: string; label: string } }) {
  const s = usePartnerStrings();
  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 md:px-6 md:py-10" data-testid="partner-shell">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-forest"><Store className="size-4" aria-hidden /> {s.portal}</p>
      {back && <Link href={back.href} className="text-sm text-muted hover:text-forest">← {back.label}</Link>}
      <h1 className="font-display text-3xl text-forest md:text-4xl">{title}</h1>
      {children}
    </div>
  );
}

/** Contact verification (Flow 1 steps 3–5, board P4). Email is confirmed by Supabase sign-up; phone by SMS when required. */
function VerifyContact({ status, user, onDone }: { status: { email_confirmed: boolean; phone_confirmed: boolean; phone_required: boolean }; user: User; onDone: () => void }) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const [phone, setPhone] = useState(user.phone ?? "");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState("");
  const send = async () => {
    setMsg("");
    const p = normalizePhone(phone);
    if (!p) { setMsg(s.errors.invalid_content); return; }
    const { error } = await sb.auth.updateUser({ phone: p });
    if (error) setMsg(error.message); else setSent(true);
  };
  const verify = async () => {
    const { error } = await sb.auth.verifyOtp({ phone: normalizePhone(phone) ?? phone, token: code.trim(), type: "phone_change" });
    if (error) setMsg(error.message); else onDone();
  };
  return (
    <section className={card} data-testid="partner-verify">
      <h2 className="font-display text-2xl text-forest">{s.verifyTitle}</h2>
      <p className="mt-1 text-sm text-muted">{s.verifyBody}</p>
      <ul className="mt-4 space-y-3 text-sm">
        <li data-testid="verify-email" data-ok={status.email_confirmed}>{status.email_confirmed ? <span className="flex items-center gap-2 text-forest"><CheckCircle2 className="size-4" /> {s.emailOk}</span> : s.emailPending}</li>
        {status.phone_required && (
          <li data-testid="verify-phone" data-ok={status.phone_confirmed}>
            {status.phone_confirmed ? <span className="flex items-center gap-2 text-forest"><CheckCircle2 className="size-4" /> {s.phoneOk}</span> : (
              <div className="space-y-2">
                <label className={label} htmlFor="pv-phone">{s.phoneLabel}</label>
                <div className="flex flex-wrap gap-2"><input id="pv-phone" className={field + " max-w-xs"} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" /><Button onClick={send} variant="outline">{s.sendCode}</Button></div>
                {sent && <div className="flex flex-wrap gap-2"><input className={field + " max-w-[10rem]"} aria-label={s.code} value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" /><Button onClick={verify}>{s.confirm}</Button></div>}
              </div>
            )}
          </li>
        )}
      </ul>
      {msg && <p className="mt-3 text-sm text-[#8a3f26]" role="alert">{msg}</p>}
    </section>
  );
}

export type GateState = { kind: "ready"; user: User } | { kind: "other" };

/**
 * Renders children only for a signed-in account with a verified contact. `next` is where sign-in returns to.
 * `requireVerified=false` lets a page show itself to signed-in but unverified users (it then explains what to do).
 */
export function PartnerGate({ next, children, requireVerified = true }: { next: string; children: (user: User) => React.ReactNode; requireVerified?: boolean }) {
  const s = usePartnerStrings();
  const { status, user } = useAuth();
  const qc = useQueryClient();
  const sb = getSupabase();
  const contact = useQuery({ queryKey: ["partner-contact", user?.id], queryFn: () => contactStatus(sb!), enabled: Boolean(sb && user), retry: false });
  if (!supabaseEnabled || status === "disabled") return <p className={card + " text-sm text-muted"} data-testid="partner-unavailable">{s.unavailable}</p>;
  if (status === "loading" || (user && contact.isLoading)) return <p className="text-sm text-muted" data-testid="partner-loading">…</p>;
  if (!user) return (
    <section className={card} data-testid="partner-signin">
      <h2 className="font-display text-2xl text-forest">{s.signInTitle}</h2>
      <p className="mt-1 text-sm text-muted">{s.signInBody}</p>
      <div className="mt-4 max-w-md"><AuthPanel next={next} /></div>
    </section>
  );
  if (contact.error) return <p className={card + " text-sm text-[#8a3f26]"} role="alert">{errorText(s, contact.error)}</p>;
  if (requireVerified && contact.data && !contact.data.verified) {
    return <VerifyContact status={contact.data} user={user} onDone={() => qc.invalidateQueries({ queryKey: ["partner-contact"] })} />;
  }
  return <>{children(user)}</>;
}

export function Terms({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  const s = usePartnerStrings();
  return (
    <label className="flex items-start gap-2.5 text-sm">
      <input type="checkbox" className="mt-1" checked={checked} onChange={(e) => onChange(e.target.checked)} data-testid="partner-terms" /> {s.terms}
    </label>
  );
}
