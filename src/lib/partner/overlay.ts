"use client";
/**
 * Public side of the Partner Portal (D99): the owner's published content is overlaid on the researched listing,
 * kept visibly separate ("From the business" + a separate date under Sources). Supabase mode only; offline builds
 * and fictional samples never show an overlay.
 */
import { useQuery } from "@tanstack/react-query";
import { getSupabase } from "@/lib/supabase/client";
import type { BusinessProfileModel } from "@/lib/business/profile";
import type { PartnerContent } from "./content";

export interface PartnerOverlay { publishedAt: string; content: PartnerContent }

export function usePartnerPublication(id: string | null): PartnerOverlay | null {
  const sb = getSupabase();
  const q = useQuery({
    queryKey: ["partner-publication", id],
    enabled: Boolean(sb && id),
    staleTime: 60_000,
    retry: false,
    queryFn: async () => {
      const { data, error } = await sb!.from("partner_publications").select("content,published_at,hidden").eq("establishment_id", id!).maybeSingle();
      if (error || !data || data.hidden) return null; // fail quiet: the researched page still shows
      return { publishedAt: data.published_at as string, content: data.content as PartnerContent };
    },
  });
  return q.data ?? null;
}

/** Owner-published facts replace the researched ones where set; offers stay a separate list. */
export function applyPartnerOverlay(m: BusinessProfileModel, o: PartnerOverlay | null): BusinessProfileModel {
  if (!o) return m;
  const c = o.content;
  return {
    ...m,
    name: c.name ?? m.name,
    address: c.address ?? m.address,
    phone: c.phone ?? m.phone,
    website: c.website ?? m.website,
    hours: c.hours ?? m.hours,
    partner: { publishedAt: o.publishedAt.slice(0, 10), description: c.description, bookingUrl: c.booking_url, offers: c.offers ?? [] },
  };
}
