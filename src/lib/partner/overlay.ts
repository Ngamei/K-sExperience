"use client";
/**
 * Public side of the Partner Portal (D99): the owner's published content is overlaid on the researched listing,
 * kept visibly separate ("From the business" + a separate date under Sources). Supabase mode only; offline builds
 * and fictional samples never show an overlay.
 */
import { useSyncExternalStore } from "react";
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
    partner: { publishedAt: o.publishedAt.slice(0, 10), description: c.description, bookingUrl: c.booking_url, offers: c.offers ?? [], walkIn: c.walk_in, zalo: c.zalo, studio: c.studio, photos: c.photos, videos: c.videos, qa: c.qa },
  };
}

/**
 * D101 owner view. The public page stays view-only; these only drive one-time notices and the draft preview.
 * Flags come from the query string (static export: no server routing): welcome=owner, published=1, preview=draft.
 */
const noSub = () => () => {};
export function usePageFlags(): { welcome: boolean; published: boolean; preview: boolean } {
  const q = useSyncExternalStore(noSub, () => window.location.search, () => "");
  const p = new URLSearchParams(q);
  return { welcome: p.get("welcome") === "owner", published: p.get("published") === "1", preview: p.get("preview") === "draft" };
}

/** True when the signed-in account manages this listing (RLS: my_partner_listings returns only the caller's own). */
export function useManagesListing(id: string | null, signedIn: boolean): boolean {
  const sb = getSupabase();
  const q = useQuery({
    queryKey: ["partner-listings-mine-ids", id, signedIn],
    enabled: Boolean(sb && id && signedIn),
    staleTime: 60_000,
    retry: false,
    queryFn: async () => {
      const { data, error } = await sb!.rpc("my_partner_listings");
      if (error) return false;
      return ((data ?? []) as { establishment_id: string }[]).some((l) => l.establishment_id === id);
    },
  });
  return q.data ?? false;
}

/** "Preview as customer": the branch's private draft rendered as the overlay. RLS lets only its managers read it. */
export function usePartnerDraftOverlay(id: string | null): PartnerOverlay | null {
  const sb = getSupabase();
  const q = useQuery({
    queryKey: ["partner-draft-preview", id],
    enabled: Boolean(sb && id),
    retry: false,
    queryFn: async () => {
      const { data, error } = await sb!.from("partner_drafts").select("content,updated_at").eq("establishment_id", id!).maybeSingle();
      if (error || !data) return null;
      return { publishedAt: data.updated_at as string, content: data.content as PartnerContent };
    },
  });
  return q.data ?? null;
}
