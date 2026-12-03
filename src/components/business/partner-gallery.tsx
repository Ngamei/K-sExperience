"use client";
/**
 * D195: the business's own published photos on its page, for every business type except Pilates (which has its own
 * "Videos & photos" panel, D184). The cover is already the banner; this small gallery shows when there is more than
 * one photo. Each photo opens full size. Only published content reaches here (or the owner's own draft preview).
 */
import { getSupabase } from "@/lib/supabase/client";
import { partnerPhotoUrl } from "@/lib/partner/api";
import { PartnerPhoto } from "@/components/partner/partner-photo";
import type { BusinessStrings } from "@/lib/i18n/business-dict";

export function PartnerGallery({ photos, name, s }: { photos: string[]; name: string; s: BusinessStrings }) {
  if (photos.length < 2) return null;
  const sb = getSupabase();
  return (
    <section className="min-w-0 space-y-2 rounded-3xl border border-line/80 bg-paper p-4 md:p-5" data-testid="partner-public-gallery">
      <h2 className="font-display text-xl text-forest">{s.partnerPhotos}</h2>
      <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {photos.map((p, i) => (
          <li key={p}>
            <a href={partnerPhotoUrl(sb, p) || undefined} target="_blank" rel="noreferrer" className="block" data-testid="partner-public-photo-link">
              <PartnerPhoto path={p} alt={`${name} · ${s.partnerPhotos} ${i + 1}`} className="aspect-square h-auto w-full" fallbackLabel={`${s.partnerPhotos} ${i + 1}`} testid="partner-public-photo" />
            </a>
          </li>
        ))}
      </ul>
      <p className="text-[11px] text-muted">{s.partnerPhotosNote}</p>
    </section>
  );
}
