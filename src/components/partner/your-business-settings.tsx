"use client";
/**
 * Settings → Your business (D101). Shown only to signed-in accounts that manage a business or have a pending
 * invitation request or new-business submission (S6-04). An owner's branch reads "Verified business": that is a
 * complete endpoint — K's Partner (paid) is a separate, optional step. One row per branch with its own draft status (one draft per branch); each opens the editor.
 * The public page itself stays view-only.
 */
import { useQuery } from "@tanstack/react-query";
import { Bell, CalendarCheck, Plus, Store } from "lucide-react";
import { bookingBadges } from "@/lib/booking/api";
import { bookingDict } from "@/lib/i18n/booking-dict";
import { useT } from "@/lib/i18n/use-t";
import { getSupabase, supabaseEnabled } from "@/lib/supabase/client";
import { useAuth } from "@/components/shell/auth-provider";
import { Badge } from "@/components/ui/badge";
import { SettingsRow, SettingsSection } from "@/components/settings/settings-ui";
import { hasUnpublished, myListings, myNotifications, myRequests, mySubmissions, type PartnerListing } from "@/lib/partner/api";
import { fill, type PartnerStrings } from "@/lib/i18n/partner-dict";
import { usePartnerStrings } from "./partner-common";

const hhmm = (iso: string) => {
  const d = new Date(iso);
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay ? d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("vi-VN");
};

export function branchStatus(l: PartnerListing, s: PartnerStrings): { text: string; tone: "forest" | "ochre" | "warn" | "outline"; key: string } {
  if (l.hidden) return { text: s.hiddenRow, tone: "warn", key: "hidden" };
  if (hasUnpublished(l)) return { text: fill(l.draft_by_me ? s.draftSavedRow : s.draftSavedOtherRow, { time: hhmm(l.draft_updated_at!) }), tone: "ochre", key: "draft" };
  if (l.published_at) return { text: s.liveNoChanges, tone: "forest", key: "live" };
  return { text: s.notPublishedYet, tone: "outline", key: "unpublished" };
}

export function YourBusinessSettings() {
  const { user } = useAuth();
  if (!supabaseEnabled || !user) return null;
  return <Section userId={user.id} />;
}

function Section({ userId }: { userId: string }) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const listings = useQuery({ queryKey: ["partner-listings", userId], queryFn: () => myListings(sb), retry: false });
  const requests = useQuery({ queryKey: ["partner-requests", userId], queryFn: () => myRequests(sb, userId), retry: false });
  const submissions = useQuery({ queryKey: ["partner-submissions", userId], queryFn: () => mySubmissions(sb, userId), retry: false });
  const any = Boolean(listings.data?.length || requests.data?.length || submissions.data?.length);
  const notes = useQuery({ queryKey: ["partner-notes", userId], queryFn: () => myNotifications(sb), retry: false, enabled: any });
  // D189: the in-app booking badge (new requests per branch); a Bookings row for branches that can take bookings.
  const badges = useQuery({ queryKey: ["booking-badges"], queryFn: () => bookingBadges(sb), retry: false, enabled: Boolean(listings.data?.length) });
  const { locale } = useT();
  const bk = bookingDict(locale);
  const rows = listings.data ?? [];
  const pending = (requests.data ?? []).filter((r) => r.status === "new").length + (submissions.data ?? []).filter((x) => x.status === "new").length;
  if (!any) return null;
  const unread = (notes.data ?? []).filter((n) => !n.read_at).length;
  return (
    <div id="your-business" className="scroll-mt-20">
      <SettingsSection title={s.yourBusiness} id="settings-your-business">
        {rows.map((l) => {
          const st = branchStatus(l, s);
          return (
            <div key={l.establishment_id} data-branch={l.establishment_id} data-status={st.key} className="contents">
              <SettingsRow icon={Store} title={l.name} subtitle={st.text} href={`/partner/edit/?id=${encodeURIComponent(l.establishment_id)}`} testId="settings-branch"
                value={l.role === "owner" ? <Badge tone="forest" data-testid="verified-business">{s.verifiedBusiness}</Badge> : undefined} />
              {l.experiences.includes("sport") && (
                <SettingsRow icon={CalendarCheck} title={`${bk.tabBookings} · ${l.name}`} href={`/partner/bookings/?id=${encodeURIComponent(l.establishment_id)}`} testId="settings-branch-bookings"
                  value={(badges.data?.get(l.establishment_id) ?? 0) > 0 ? <Badge tone="ochre" data-testid="settings-bookings-badge">{fill(bk.newCount, { n: String(badges.data!.get(l.establishment_id)) })}</Badge> : undefined} />
              )}
            </div>
          );
        })}
        <SettingsRow icon={Bell} title={s.notesRequests} subtitle={s.notesRequestsSub} href="/partner/" testId="settings-business-notes"
          value={unread + pending > 0 ? <Badge tone="ochre">{unread + pending}</Badge> : undefined} />
        <SettingsRow icon={Plus} title={s.manageAnother} subtitle={s.manageAnotherSub} href="/partner/join/" testId="settings-manage-another" />
      </SettingsSection>
      <p className="mt-1.5 px-1 text-xs text-muted">{s.yourBusinessHint}</p>
    </div>
  );
}
