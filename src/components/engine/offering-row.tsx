"use client";
import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { useState } from "react";
import type { EvidenceType, LinkStatus } from "@/lib/data/evidence";
import type { OfferingImage } from "@/engine/offering-image";
import { useT } from "@/lib/i18n/use-t";
import { loc } from "@/experiences/registry";
import { COPY, fill } from "@/engine/copy";
import { SampleBadge } from "@/components/food/badges";
import { VenueThumb } from "@/components/food/dish-image";

export interface OfferingRowProps {
  establishment: {
    id: string; name: string; address: string; neighbourhood: string; isSample: boolean;
    priceRange?: string; highlights?: string[]; googleMapsUrl?: string; contact?: { phone?: string };
  };
  /** Localised venue type ("Eatery", "Café", "Studio"…). */
  typeLabel: string;
  /** Establishment page URL. */
  href: string;
  offering: { status: LinkStatus; lastVerified?: string; menuEvidence?: { type: EvidenceType; note: string; url?: string } };
  /** Offering price, already formatted with its unit ("55.000–70.000 ₫ / bowl"). */
  priceText?: string;
  image: OfferingImage | null;
  /** Item name for the image alt text. */
  itemName: string;
  /** Module noun for photo captions ("dish", "coffee", "treatment", "activity"). Defaults to the Food wording. */
  itemNoun?: string;
  /** Item illustration shown when no photo exists (fallback level 4 before the generic icon). */
  fallback?: React.ReactNode;
}

/**
 * Establishment card on an item page — shared by every experience module (Food dish pages included).
 * Shows the offering photo (with fallback to the icon), name, address, type, price, phone and directions. D123 (PO): no per-card photo credit, evidence note, evidence-status chip or last-checked date — the evidence stays on the
 * place page and in Admin; photo credits are listed once under the list (OfferingPhotoCredits).
 */
export function OfferingRow({ establishment: e, typeLabel, href, offering: o, priceText, image, itemName, itemNoun, fallback, badge }: OfferingRowProps & { badge?: React.ReactNode }) {
  const { t, locale } = useT();
  const noun = itemNoun ?? (locale === "vi" ? "món" : "dish");
  // Captions never present a reference image as the venue's own photo.
  const caption = (k: OfferingImage["kind"]) =>
    fill(loc(k === "venue-specific" ? COPY.photoVenue : k === "menu-photo" ? COPY.photoMenu : k === "delivery-listing" ? COPY.photoDelivery : COPY.photoReference, locale), { item: noun });
  // Remember a failed image so the card falls back to the icon and drops the photo credit.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const img = image && image.url !== failedUrl ? image : null;
  return (
    <div className="rounded-2xl border border-line/80 bg-ivory/60 p-3.5" data-testid="venue-row" data-venue-id={e.id} data-status={o.status} data-last-checked={o.lastVerified ?? ""}>
      <div className="flex items-start gap-3">
        <VenueThumb image={img} alt={`${itemName} — ${e.name}`} onError={setFailedUrl} fallback={fallback} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Link href={href} className="font-medium hover:text-forest hover:underline">{e.name}</Link>
            {e.isSample && <SampleBadge />}
            {badge}
          </div>
          <p className="text-xs text-muted">{e.address}</p>
          <p className="text-xs text-muted">{e.neighbourhood} · {typeLabel}{e.priceRange ? ` · ${e.priceRange}` : ""}{priceText ? ` · ${priceText}` : ""}</p>
          {e.highlights?.length ? <p className="mt-1 text-xs text-forest">{e.highlights.join(" · ")}</p> : null}
          {/* D123: the photo credit is shown once under the list (OfferingPhotoCredits); kept here for screen readers. */}
          {img && <span className="sr-only" data-testid="venue-photo-credit">{caption(img.kind)} · {img.attribution} · {img.license}</span>}
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2 sm:pl-[76px]">
        {e.contact?.phone && !e.isSample && (
          <a href={`tel:${e.contact.phone.replace(/\s/g, "")}`} className="inline-flex h-7 items-center gap-1 rounded-full border border-line px-3 text-[11.5px] hover:border-forest/40" data-testid="venue-phone">
            <Phone className="size-3.5" /> {e.contact.phone}
          </a>
        )}
        {e.googleMapsUrl && (
          <a href={e.googleMapsUrl} target="_blank" rel="noreferrer" className="inline-flex h-7 items-center gap-1 rounded-full bg-forest px-3 text-[11.5px] font-medium text-ivory hover:bg-forest-soft" data-testid="google-maps-link">
            <MapPin className="size-3.5" /> {t("place.googleMaps")}
          </a>
        )}
      </div>
    </div>
  );
}

/** D123 — the licence credits for the photos in an offerings list, once each (CC BY-SA needs the credit shown). */
export function OfferingPhotoCredits({ images, itemNoun }: { images: (OfferingImage | null)[]; itemNoun?: string }) {
  const { locale } = useT();
  const noun = itemNoun ?? (locale === "vi" ? "món" : "dish");
  const seen = new Map<string, OfferingImage>();
  // The item's own reference photo is credited under the page's main photo already — only list the others (PO 2026-12-01).
  for (const img of images) if (img && img.kind !== "generic-dish") seen.set(`${img.kind}|${img.attribution}|${img.license}|${img.sourceUrl ?? ""}`, img);
  if (!seen.size) return null;
  const caption = (k: OfferingImage["kind"]) => fill(loc(k === "generic-dish" ? COPY.creditReference : COPY.creditVenue, locale), { item: noun });
  return (
    <p className="text-[11px] leading-snug text-muted" data-testid="photo-credits">
      {[...seen.values()].map((img, i) => (
        <span key={i} className="mr-2 inline-block">
          {caption(img.kind)}: {img.attribution} ·{" "}
          {img.sourceUrl ? <a href={img.sourceUrl} target="_blank" rel="noreferrer" className="underline hover:text-forest">{img.license}</a> : img.license}
        </span>
      ))}
    </p>
  );
}
