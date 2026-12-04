"use client";
/**
 * Sponsored slot (D190, mockup B4). One labelled card ("Quảng cáo" / "Sponsored") inserted at the top of Nearby and
 * the category lists; the organic list below is unchanged (the same place may also appear in it). "Why am I seeing
 * this?" explains the ad and offers "Report this ad" (the existing customer-report form). Only in Supabase mode, and
 * only when get_sponsored returns an eligible campaign: off, samples, unpublished pages → nothing is shown.
 * Views and taps are counted per random browser id (adViewerId), never per account; no tracking across sites.
 */
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { getSupabase, supabaseEnabled } from "@/lib/supabase/client";
import { useT } from "@/lib/i18n/use-t";
import { fillP, promotionDict } from "@/lib/i18n/promotion-dict";
import { getSponsored, getWeeklyPicks, recordAdTap } from "@/lib/promotion/api";
import { adViewerId, type Placement, type SponsoredPick } from "@/lib/promotion/sponsored";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ReportDialog } from "./report-dialog";
import type { ExperienceId } from "@/experiences/registry";

/** The one ad for this list, if any. The point is rounded (~1 km) so the query is not refetched on every small move. */
export function useSponsored(placement: Placement, exp: string, point: { lat: number; lon: number } | null, enabled = true) {
  const p = point ? { lat: Math.round(point.lat * 100) / 100, lon: Math.round(point.lon * 100) / 100 } : null;
  return useQuery({
    queryKey: ["sponsored", placement, exp, p?.lat, p?.lon],
    queryFn: () => getSponsored(getSupabase()!, placement, exp, p, adViewerId()),
    enabled: supabaseEnabled && enabled,
    staleTime: 5 * 60_000,
    retry: false,
  });
}

/**
 * PROMO-06 (D200): this week's weekly-slot holders for the "Gợi ý tuần này" block. Asked only after the top slot has
 * settled, so the business already shown first is left out (`exclude`).
 */
export function useWeeklyPicks(placement: Placement, exp: string, point: { lat: number; lon: number } | null, exclude: string | null, enabled = true) {
  const p = point ? { lat: Math.round(point.lat * 100) / 100, lon: Math.round(point.lon * 100) / 100 } : null;
  return useQuery({
    queryKey: ["weekly-picks", placement, exp, p?.lat, p?.lon, exclude],
    queryFn: () => getWeeklyPicks(getSupabase()!, placement, exp, p, adViewerId(), exclude),
    enabled: supabaseEnabled && enabled,
    staleTime: 5 * 60_000,
    retry: false,
  });
}

/** A tap on an ad (card, block card or map pin): counted once per browser and day by record_ad_tap, never blocking. */
export function tapAd(ad: SponsoredPick, placement: Placement) {
  const target = ad.campaign_id ?? ad.slot_id;
  if (target) void recordAdTap(getSupabase()!, target, adViewerId(), placement).catch(() => undefined);
}

export function SponsoredCard({ ad, placement, href, km }: { ad: SponsoredPick; placement: Placement; href: string; km?: number }) {
  const { locale } = useT();
  const p = promotionDict(locale);
  const [why, setWhy] = useState(false);
  const [report, setReport] = useState(false);
  const tap = () => tapAd(ad, placement);
  return (
    <article className="flex gap-3 rounded-2xl border-[1.5px] border-charcoal bg-paper p-3" data-testid="sponsored-card" data-establishment={ad.establishment_id} data-kind={ad.kind}>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="rounded-md bg-charcoal px-1.5 py-px font-bold tracking-wide text-paper" data-testid="sponsored-label">{p.ad}</span>
          <button type="button" className="text-muted underline-offset-2 hover:underline" onClick={() => setWhy(true)} data-testid="sponsored-why">· {p.whySee}</button>
        </p>
        <Link href={href} onClick={tap} className="mt-1 block hover:text-forest" data-testid="sponsored-link">
          <span className="block font-medium">{ad.name}</span>
          <span className="block text-xs text-muted"><MapPin className="mr-0.5 inline size-3" aria-hidden />{ad.neighbourhood} · {ad.venue_type}{km !== undefined ? ` · ${km.toFixed(1)} km` : ""}</span>
          {ad.offer && <span className="mt-1 inline-flex rounded-full bg-[#DDF3EE] px-2 py-0.5 text-[11px] font-semibold text-[#1d5a4f]" data-testid="sponsored-offer">{ad.offer}</span>}
        </Link>
      </div>
      <Sheet open={why} onOpenChange={setWhy} title={p.aboutAd}>
        <div className="space-y-3 text-sm leading-relaxed" data-testid="sponsored-why-sheet">
          <p>{fillP(ad.kind === "weekly" ? p.aboutWeeklyBody : p.aboutAdBody, { name: ad.name, area: ad.neighbourhood })}</p>
          <p>{p.aboutAdRules}</p>
          <p className="text-muted">{p.aboutAdPrivacy}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => { setWhy(false); setReport(true); }} data-testid="sponsored-report">{p.reportAd}</Button>
            <Button variant="ghost" onClick={() => setWhy(false)}>{p.close}</Button>
          </div>
        </div>
      </Sheet>
      {report && <ReportDialog target={{ establishmentId: ad.establishment_id, establishmentName: ad.name, experience: ad.experience as ExperienceId }} open={report} onOpenChange={setReport} />}
    </article>
  );
}

/**
 * PROMO-06 (D200): "Gợi ý tuần này / Suggested this week" — one labelled block of this week's weekly-slot holders,
 * placed by withWeeklyBlock (never first, density kept). Each card is a normal SponsoredCard, so it carries the
 * "Quảng cáo" label, "Why am I seeing this?" and "Report this ad".
 */
export function WeeklyPicksBlock({ ads, placement, href, km }: { ads: SponsoredPick[]; placement: Placement; href: (ad: SponsoredPick) => string; km?: (ad: SponsoredPick) => number }) {
  const { locale } = useT();
  const p = promotionDict(locale);
  return (
    <section className="rounded-3xl bg-[#F3EEE2] p-2.5" aria-label={p.weeklyTitle} data-testid="weekly-picks">
      <h2 className="px-1 pb-2 text-xs font-semibold uppercase tracking-wide text-charcoal/80" data-testid="weekly-picks-title">{p.weeklyTitle}</h2>
      <div className="grid gap-2">
        {ads.map((ad) => <SponsoredCard key={ad.establishment_id} ad={ad} placement={placement} href={href(ad)} km={km?.(ad)} />)}
      </div>
    </section>
  );
}
