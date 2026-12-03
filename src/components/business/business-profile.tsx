"use client";
import { GoogleMapPanel } from "./google-map-panel";
/**
 * Business Profile Engine — shared public profile for every business type (KEX-BIZ-02).
 * HeroMedia · BranchIdentity · ContactFacts · ContactActions · OfferingList (+ PriceEntitlement, EvidenceLabel) ·
 * HoursPanel · SourceFreshness · ReportCorrection / ClaimBusiness. Type-specific only through BUSINESS_TYPE_DEFS.
 */
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, BadgeCheck, Bookmark, Images, Check, Clock, ExternalLink, Globe, Lock, MapPin, Navigation, Phone, Store, TriangleAlert } from "lucide-react";
import { loc, themeVars } from "@/experiences/registry";
import { useUser } from "@/lib/store/user";
import { BUSINESS_TYPE_DEFS, formatVnd, priceAccess, type BusinessProfileModel, type BusinessTypeDef, type ProfileOffering } from "@/lib/business/profile";
import { businessDict, type BusinessStrings } from "@/lib/i18n/business-dict";
import { isOpenAt } from "@/lib/food/hours";
import { useT } from "@/lib/i18n/use-t";
import { COPY } from "@/engine/copy";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShareButton } from "@/components/ui/share-button";
import { SampleBadge } from "@/components/food/badges";
import { useAuth } from "@/components/shell/auth-provider";
import { useVenuePhotos } from "./venue-photos";
import { InfoStateLabel, restrictedText } from "./info-state-label";
import { infoState } from "@/lib/membership/plans";
import { ReportButton } from "./report-dialog";
import { cn } from "@/lib/utils";
import { supabaseEnabled } from "@/lib/supabase/client";
import { applyPartnerOverlay, useManagesListing, usePageFlags, usePartnerDraftOverlay, usePartnerPublication } from "@/lib/partner/overlay";
import { fill, partnerDict } from "@/lib/i18n/partner-dict";
import { priceText, type PartnerOffer } from "@/lib/partner/content";
import { PartnerPhoto } from "@/components/partner/partner-photo";
import { PartnerGallery } from "./partner-gallery";
import { isTestBusiness } from "@/lib/partner/api";
import { PilatesClasses, PilatesMedia, PilatesStudioFacts } from "./pilates-public";
import { BusinessQa } from "./business-qa";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

/** Schematic illustration per business type — always labelled, never presented as the venue. */
function HeroIllustration({ def, s, mapsUrl }: { def: BusinessTypeDef; s: BusinessStrings; mapsUrl?: string }) {
  const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const art: Record<BusinessTypeDef["art"], React.ReactNode> = {
    plate: <><circle cx="100" cy="50" r="30" {...stroke} /><circle cx="100" cy="50" r="18" {...stroke} /><path d="M52 24v52M46 24v14a6 6 0 0 0 12 0V24M148 24c-8 6-8 26 0 30v22" {...stroke} /></>,
    cups: <>{[40, 85, 130].map((x) => <g key={x}><rect x={x} y="24" width="34" height="54" rx="6" {...stroke} /><path d={`M${x + 34} 38a10 10 0 0 1 0 20`} {...stroke} /><path d={`M${x} 40h34`} {...stroke} /></g>)}</>,
    glass: <>{[50, 92, 134].map((x) => <g key={x}><path d={`M${x} 22h28l-4 56h-20z`} {...stroke} /><path d={`M${x + 2} 36h24`} {...stroke} /></g>)}</>,
    nails: <>{[60, 85, 110, 135].map((x, i) => <rect key={x} x={x} y={30 - (i % 2) * 6} width="16" height="40" rx="8" {...stroke} />)}</>,
    massage: <><rect x="45" y="30" width="110" height="26" rx="8" {...stroke} /><circle cx="64" cy="43" r="8" {...stroke} /><path d="M58 56v22M142 56v22" {...stroke} /></>,
    pilates: <>{[48, 108].map((x) => <g key={x}><path d={`M${x} 20h16M${x} 20v28`} {...stroke} /><rect x={x - 2} y="48" width="48" height="14" rx="5" {...stroke} /><path d={`M${x + 4} 62v16M${x + 40} 62v16`} {...stroke} /></g>)}</>,
    court: <><rect x="50" y="18" width="100" height="62" {...stroke} /><path d="M50 49h100M86 18v62M114 18v62" {...stroke} /></>,
    bags: <>{[55, 90, 125].map((x) => <g key={x}><rect x={x} y="34" width="26" height="44" rx="2" {...stroke} /><path d={`M${x + 6} 34v-6a7 7 0 0 1 14 0v6`} {...stroke} /></g>)}</>,
  };
  const [imgFailed, setImgFailed] = useState(false);
  const image = def.defaultImage && !imgFailed ? def.defaultImage : null;
  return (
    <div className="relative overflow-hidden rounded-2xl bg-sage-soft/70 text-forest" data-testid="hero-media" data-art={def.art} data-media="illustration" data-default={image ? "image" : "drawing"}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- static default banner shipped with the app
        <img src={image} alt="" className="h-40 w-full object-cover md:h-56" onError={() => setImgFailed(true)} data-testid="hero-default-image" />
      ) : (
        <svg viewBox="0 0 200 100" className="mx-auto h-32 w-full max-w-sm md:h-40" role="img" aria-label={s.illustration}>{art[def.art]}</svg>
      )}
      <span className="sr-only" data-testid="hero-illustrative-label">{s.illustration}</span>
      {/* C7 / D96 (supersedes D80's "no visible label"): a small visible caption so no one takes it for this venue. */}
      <span aria-hidden className="absolute left-3 top-2 rounded-full bg-paper/90 px-2 py-0.5 text-[10.5px] font-medium text-charcoal/80 shadow-sm" data-testid="hero-reference-caption">{s.referenceImage}</span>
      {mapsUrl && (
        <a href={mapsUrl} target="_blank" rel="noreferrer" className="absolute bottom-2 right-3 inline-flex items-center gap-1 rounded-full bg-paper/95 px-2.5 py-1 text-xs font-medium text-forest shadow-sm hover:bg-paper" data-testid="maps-photos-link">
          <Images className="size-3.5" aria-hidden /> {s.mapsPhotos}
        </a>
      )}
    </div>
  );
}

/**
 * HeroMedia: the venue's own credited photo (data/venue-photos.json · venue_photos) when one exists,
 * otherwise the labelled illustration. A photo that fails to load falls back to the illustration.
 */
function HeroMedia({ def, s, venueId, name, mapsUrl }: { def: BusinessTypeDef; s: BusinessStrings; venueId: string; name: string; mapsUrl?: string }) {
  const { locale } = useT();
  const photos = useVenuePhotos(venueId);
  const [failed, setFailed] = useState<string[]>([]);
  const photo = photos.find((p) => !failed.includes(p.url));
  if (!photo) return <HeroIllustration def={def} s={s} mapsUrl={mapsUrl} />;
  const caption = photo.caption ? loc(photo.caption, locale) : s.photoKinds[photo.kind];
  return (
    <figure className="overflow-hidden rounded-2xl bg-ivory-deep" data-testid="hero-media" data-media="photo" data-kind={photo.kind}>
      {/* eslint-disable-next-line @next/next/no-img-element -- licensed third-party photo (Wikimedia Commons), shown with its credit */}
      <img src={photo.url} alt={`${name} — ${caption}`} className="h-48 w-full object-cover object-[center_30%] md:h-64" loading="eager" referrerPolicy="no-referrer" onError={() => setFailed((f) => [...f, photo.url])} data-testid="hero-photo" />
      <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 px-3 py-1.5 text-[11px] text-muted" data-testid="hero-credit">
        <span>{caption}</span>
        <span>{s.photo}: <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="underline hover:text-forest">{photo.attribution}</a> · {photo.license}</span>
      </figcaption>
    </figure>
  );
}

function Fact({ icon: Icon, label, children, testid, known }: { icon: typeof Phone; label: string; children: React.ReactNode; testid: string; known: boolean }) {
  return (
    <div className="flex gap-2.5" data-testid={testid} data-known={known}>
      <Icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
      <div className="min-w-0 text-sm"><dt className="text-xs text-muted">{label}</dt><dd className={cn("break-words", !known && "text-muted")}>{children}</dd></div>
    </div>
  );
}

/**
 * PriceEntitlement: the one place that decides what a viewer sees of a complete-menu price. "No price recorded"
 * (unavailable) and "your plan does not include it" (restricted) are always labelled differently.
 */
function PriceEntitlement({ o, s }: { o: ProfileOffering; s: BusinessStrings }) {
  const { membership, status } = useAuth();
  const tier = status === "signed-in" ? membership : null;
  // Unlock state per establishment is not loaded yet: harmless while limits are not enforced (everything is available).
  const state = infoState("completeMenuPrices", tier, { hasData: !!o.priceVnd, unlocked: false, usedUnlocks: 0 });
  if (state === "unavailable" || !o.priceVnd) return <InfoStateLabel state="unavailable" testid="offering-price" legacyState="unknown">{s.priceNotRecorded}</InfoStateLabel>;
  if (state === "available") return <span className="font-semibold tabular-nums text-forest" data-testid="offering-price" data-state="shown" data-info="available">{formatVnd(o.priceVnd)}{o.priceUnit ? <span className="block text-right text-[11px] font-normal text-muted">{o.priceUnit}</span> : null}</span>;
  const access = priceAccess(tier, { unlocked: false, usedUnlocks: 0 });
  // Enforcement path (KEX-MEM-04): unlocking goes through the unlock_menu RPC (0016); until it is wired the control is inert.
  if (access === "unlockable") return <Button size="sm" variant="outline" disabled data-testid="offering-price" data-state={access} data-info="restricted"><Lock /> {s.unlockPrice}</Button>;
  return <InfoStateLabel state="restricted" testid="offering-price" legacyState={access}>{restrictedText("completeMenuPrices", tier, s)}</InfoStateLabel>;
}

/**
 * D144 — the restaurant's Menu reads like a printed menu: dish name, a dotted leader, the price; the English name
 * underneath. The evidence, status and last-checked details stay in the data and Admin, not on this list.
 */
function OfferingList({ items, s, testid }: { items: ProfileOffering[]; s: BusinessStrings; testid: string; thumb?: (id: string) => React.ReactNode }) {
  if (!items.length) return <p className="rounded-2xl bg-ivory p-4 text-sm text-muted" data-testid="offerings-empty">{s.noOfferings}</p>;
  return (
    <ol className="mt-2 space-y-3" data-testid="offering-list">
      {items.map((o) => (
        <li key={o.id} data-testid={testid} data-offering={o.id} data-status={o.status}>
          {o.href ? <Link href={o.href} className="font-display text-[16px] leading-snug text-charcoal hover:text-forest hover:underline">{o.name}</Link> : <span className="font-display text-[16px] leading-snug text-charcoal">{o.name}</span>}
          <div className="flex items-baseline gap-2">
            <span className="min-w-0 truncate text-xs italic text-muted">{o.detail}</span>
            <span aria-hidden className="min-w-3 flex-1 translate-y-[-3px] border-b border-dotted border-charcoal/30" />
            <span className="shrink-0 text-right text-[13px] [&_[data-info=unavailable]]:text-[11px] [&_[data-info=unavailable]]:text-muted"><PriceEntitlement o={o} s={s} /></span>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** D99: what the business published itself — kept apart from K's researched, evidence-labelled offerings. */
/**
 * The business's own menu (D99), kept separate from K's research. D107: service groups, duration, price types and
 * add-ons under their main service; walk-in / Zalo. D108: a dish linked to K's catalogue shows its catalogue link
 * and the shop's variant — it never changes the catalogue and is never "verified available".
 */
function PartnerOffers({ p, s, locale }: { p: NonNullable<BusinessProfileModel["partner"]>; s: BusinessStrings; locale: "vi" | "en" }) {
  const mains = p.offers.filter((o) => !o.addon_of);
  const addOns = (title: string) => p.offers.filter((o) => o.addon_of === title);
  const groups = [...new Set(mains.map((o) => o.group ?? ""))];
  const zaloHref = p.zalo ? (p.zalo.startsWith("http") ? p.zalo : `https://zalo.me/${p.zalo.replace(/[^0-9]/g, "")}`) : undefined;
  const row = (o: PartnerOffer, i: number, addon = false) => (
    <li key={`${o.title}-${i}`} className={"flex items-start gap-3 text-sm" + (addon ? " pl-4 text-[13px]" : "")} data-testid={addon ? "partner-addon-public" : "partner-offer-public"}>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{addon && <span className="mr-1 text-xs text-muted">+ {s.addOn}:</span>}{o.title}{o.variant ? ` · ${o.variant}` : ""}</p>
        {(o.duration_min || o.schedule) && <p className="text-xs text-muted">{[o.duration_min ? `${o.duration_min} ${s.min}` : null, o.schedule].filter(Boolean).join(" · ")}</p>}
        {o.catalogue_id && <Link href={`/dishes/${o.catalogue_id}/`} className="text-xs font-medium underline" data-testid="partner-offer-catalogue">{s.inCatalogue} ›</Link>}
        {(o.booking_url ?? p.bookingUrl) && o.kind !== "dish" && <a className="ml-2 text-xs font-medium underline" href={o.booking_url ?? p.bookingUrl} target="_blank" rel="noreferrer">{s.bookVia} ↗</a>}
      </div>
      {priceText(o, locale) && <span className="shrink-0 font-semibold text-forest" data-testid="partner-offer-price">{priceText(o, locale)}</span>}
    </li>
  );
  return (
    <div className="mb-4 rounded-2xl bg-ivory-deep/60 p-3" data-testid="partner-offers-public">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-forest">{s.fromBusiness}</p>
      {(p.walkIn || zaloHref) && (
        <p className="mb-2 flex flex-wrap gap-2 text-xs" data-testid="partner-how-to-book-public">
          {p.walkIn && <Badge tone="forest">{s.walkIn}</Badge>}
          {zaloHref && <a href={zaloHref} target="_blank" rel="noreferrer" className="font-medium underline">{s.zaloBook} ↗</a>}
        </p>
      )}
      {groups.map((g) => (
        <div key={g || "_"} className="mt-2 first:mt-0" data-testid="partner-offer-group-public">
          {g && <p className="mb-1 text-xs font-semibold text-muted">{g}</p>}
          <ul className="space-y-2.5">
            {mains.filter((o) => (o.group ?? "") === g).flatMap((o, i) => [row(o, i), ...addOns(o.title).map((a, k) => row(a, 1000 + i * 50 + k, true))])}
          </ul>
        </div>
      ))}
    </div>
  );
}

export interface ProfileActions {
  saved: boolean; onSave: () => void; saveTestId: string;
  visitedOn?: string; onVisited: () => void; visitedTestId: string;
  /** D150: replaces the plain "Visited" button (Food restaurants: "I tried here" with a dish picker and stamp). */
  visitedSlot?: React.ReactNode;
  mapsTestId?: string;
}

export function BusinessProfile({ model: researched, back, actions, offeringTestId = "offering-row", testid, thumb, children, media, badge }: {
  /** D171: an extra badge under the name (e.g. Vegetarian only / options). */
  badge?: React.ReactNode;
  model: BusinessProfileModel; back: { href: string; label: string }; actions: ProfileActions; offeringTestId?: string; testid: string; children?: React.ReactNode;
  /** D145: the wide (2/3) slot beside the Menu — e.g. the place's videos. Without it the Google Map takes that slot. */
  media?: React.ReactNode;
  /** Optional offering thumbnail (credited photo or illustration) in place of the row number. */
  thumb?: (offeringId: string) => React.ReactNode;
}) {
  const { locale } = useT();
  const s = businessDict(locale);
  // D99: the business's own published update (Partner Portal), overlaid and labelled separately. Never on samples.
  // D187: K's labelled test businesses ("sample-…") show their owner's update; other samples never do.
  const overlayId = researched.isSample && !isTestBusiness(researched.id) ? null : researched.id;
  const published = usePartnerPublication(overlayId);
  // D101: view-only for everyone. Owners only get one-time notices and, from the editor, a preview of their draft.
  const { user } = useAuth();
  const flags = usePageFlags();
  const manages = useManagesListing(overlayId, Boolean(user));
  const draft = usePartnerDraftOverlay(flags.preview && manages ? researched.id : null);
  const previewing = flags.preview && manages;
  const overlay = previewing ? draft : published;
  const [dismissed, setDismissed] = useState(false);
  const dismiss = () => { setDismissed(true); window.history.replaceState(null, "", window.location.pathname + window.location.search.replace(/[?&](welcome|published)=[^&]*/g, "").replace(/^&/, "?")); };
  const ps = partnerDict(locale);
  const m = applyPartnerOverlay(researched, overlay);
  const def = BUSINESS_TYPE_DEFS[m.type];
  const open = isOpenAt(m.hours, new Date());
  const action = "h-11 justify-center rounded-xl";
  const appearance = useUser((st) => st.appearance) ?? "light"; // D179
  const neon = useUser((st) => st.neon) ?? "aqua";
  return (
    <article className={cn("mx-auto space-y-5 px-4 py-6 md:px-6 md:py-10", m.type === "pilates" && m.partner ? "max-w-6xl" : "max-w-4xl")} style={themeVars(def.experience, appearance, neon) as React.CSSProperties} data-testid={testid} data-business-type={m.type}>
      <Link href={back.href} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-forest"><ArrowLeft className="size-4" /> {back.label}</Link>
      {previewing && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-forest px-4 py-2.5 text-sm text-paper" data-testid="owner-preview-bar">
          <span>{ps.previewBar}</span>
          <Button asChild size="sm" variant="outline" className="bg-paper text-forest"><Link href={`/partner/edit/?id=${encodeURIComponent(m.id)}`}>{ps.backToEditing}</Link></Button>
        </div>
      )}
      {!previewing && manages && !dismissed && (flags.welcome || flags.published) && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-charcoal px-4 py-2.5 text-sm text-paper" role="status" data-testid="owner-toast">
          <span className="flex-1">{flags.published ? ps.publishedToast : fill(ps.welcomeToast, { name: m.name })}</span>
          {flags.welcome && <Link href="/settings/#your-business" className="underline">{ps.toSettings}</Link>}
          <button type="button" className="underline" onClick={dismiss}>{ps.dismiss}</button>
        </div>
      )}
      {m.isSample && (
        <div className="flex gap-2 rounded-2xl bg-[#fff1c2] p-3 text-sm text-[#5f4a0f] ring-1 ring-[#e4c35a]" data-testid="sample-warning"><TriangleAlert className="size-5 shrink-0" /> {locale === "vi" ? "Đây là quán mẫu hư cấu dùng để minh họa giao diện. Đừng tìm đến — nơi này không tồn tại." : "This is a fictional sample venue used to demonstrate the interface. Do not visit — it does not exist."}</div>
      )}
      {m.closure && (
        <div className="flex gap-2 rounded-2xl bg-[#fde8e4] p-3 text-sm text-[#7a2e1f] ring-1 ring-[#e7a596]" data-testid="closure-notice" data-status={m.closure.status}>
          <TriangleAlert className="size-5 shrink-0" />
          <span>{m.closure.status === "permanently-closed" ? (locale === "vi" ? "Đã đóng cửa vĩnh viễn" : "Permanently closed") : (locale === "vi" ? "Đang tạm đóng cửa" : "Temporarily closed")}
            {" · "}{locale === "vi" ? "ghi nhận" : "reported"} {m.closure.reportedOn}. {locale === "vi" ? "Không còn được gợi ý." : "No longer recommended."}</span>
        </div>
      )}

      <section className="space-y-4 rounded-3xl border border-line/80 bg-paper p-4 md:p-5">
        {/* D184/D195: the business's own first photo (any type) is the banner; otherwise K's licensed photo or illustration. */}
        {m.partner?.photos?.length ? <PartnerPhoto path={m.partner.photos[0]} alt={m.name} className="h-48 w-full md:h-64" fallbackLabel={s.illustration} testid="hero-partner-photo" />
          : <HeroMedia def={def} s={s} venueId={m.id} name={m.name} mapsUrl={m.isSample ? undefined : m.mapsUrl} />}
        {/* D147: under the photo, the details take 2/3 and "On the map" the right 1/3. */}
        <div className="grid gap-5 md:grid-cols-3">
          <div className="min-w-0 space-y-4 md:col-span-2">
          <header data-testid="branch-identity">
            <h1 className="font-display text-3xl text-forest md:text-4xl">{m.name}</h1>
            <p className="mt-1 text-sm text-muted">{[m.area, loc(def.label, locale)].filter(Boolean).join(" · ")}</p>
            {badge && <div className="mt-1.5">{badge}</div>}
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted" data-testid="profile-management" data-management={m.partner ? "partner" : "platform"}><Store className="size-3.5" aria-hidden /> {m.partner ? s.partnerManaged : s.managed}</p>
            {m.partner && <p className="mt-2"><Badge tone="forest" data-testid="badge-contact-verified"><BadgeCheck className="size-3.5" aria-hidden /> {s.contactVerified}</Badge></p>}
            {m.partner?.description && <p className="mt-3 max-w-prose text-sm" data-testid="partner-description">{m.partner.description}</p>}
            {(m.priceRange || m.chips.length > 0 || m.isSample) && (
              <ul className="mt-3 flex flex-wrap gap-1.5" data-testid="profile-chips">
                {m.isSample && <li><SampleBadge /></li>}
                {m.priceRange && <li><Badge tone="forest" data-testid="profile-price-range">{m.priceRange}</Badge></li>}
                {m.chips.map((c) => <li key={c}><Badge tone="forest">{c}</Badge></li>)}
              </ul>
            )}
          </header>

          <dl className="grid gap-3 border-t border-line/70 pt-4 sm:grid-cols-2" data-testid="contact-facts">
            <Fact icon={MapPin} label={s.address} testid="fact-address" known>{m.address}</Fact>
            <Fact icon={Phone} label={s.phone} testid="fact-phone" known={Boolean(m.phone)}>{m.phone ?? s.notPublished}</Fact>
            <Fact icon={Clock} label={s.hours} testid="fact-hours" known={Boolean(m.hours)}>{m.hours ? (open === null ? s.hoursUnknown : open ? s.openNow : s.closedNow) : s.hoursUnknown}</Fact>
            <Fact icon={Globe} label={s.web} testid="fact-web" known={Boolean(m.website || m.social)}>
              {m.website || m.social ? <span className="flex flex-wrap gap-x-3">{m.website && <a href={m.website} target="_blank" rel="noreferrer" className="underline">{new URL(m.website).host}</a>}{m.social && <a href={m.social} target="_blank" rel="noreferrer" className="underline">{new URL(m.social).host}</a>}</span> : s.notPublished}
            </Fact>
          </dl>
          {m.precision === "street" && <p className="text-xs text-[#8a6420]" data-testid="approx-location">{loc(COPY.approxLocation, locale)}</p>}
          {m.precision === "building" && <p className="text-xs text-[#8a6420]" data-testid="building-location">{loc(COPY.buildingLocation, locale)}</p>}

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="contact-actions">
            {m.phone ? <Button asChild variant="subtle" className={action}><a href={`tel:${m.phone.replace(/\s/g, "")}`} data-testid="action-call"><Phone /> {s.call}</a></Button>
              : <Button variant="subtle" className={action} disabled data-testid="action-call" title={s.noPhone}><Phone /> {s.noPhone}</Button>}
            {m.isSample ? <Button variant="subtle" className={action} disabled><Navigation /> {s.directions}</Button>
              : <Button asChild variant="subtle" className={action}><a href={m.mapsUrl} target="_blank" rel="noreferrer" data-testid={actions.mapsTestId ?? "action-directions"}><Navigation /> {s.directions}</a></Button>}
            <Button variant={actions.saved ? "primary" : "subtle"} className={action} onClick={actions.onSave} aria-pressed={actions.saved} disabled={m.isSample} data-testid={actions.saveTestId}><Bookmark className={actions.saved ? "fill-current" : ""} /> {actions.saved ? s.saved : s.save}</Button>
            <ShareButton title={m.name} variant="subtle" className={action} />
          </div>
          {m.links && m.links.length > 0 && (
            <div className="flex flex-wrap gap-2" data-testid="profile-links">{m.links.map((l) => <Button key={l.url} asChild variant="outline" size="sm"><a href={l.url} target="_blank" rel="noreferrer"><ExternalLink /> {l.label}</a></Button>)}</div>
          )}
          {!m.isSample && actions.visitedSlot}
          {!m.isSample && !actions.visitedSlot && (
            <Button variant={actions.visitedOn ? "primary" : "outline"} size="sm" onClick={actions.onVisited} aria-pressed={Boolean(actions.visitedOn)} data-testid={actions.visitedTestId}>
              <Check /> {actions.visitedOn ? s.visitedOn.replace("{d}", actions.visitedOn) : s.visited}
            </Button>
          )}
          </div>
          {!m.isSample && <div className="min-w-0"><GoogleMapPanel name={m.name} address={m.address} /></div>}
        </div>
      </section>

      {/* D195: the business's own photos for every other type — the cover is the banner, the rest in a small gallery. */}
      {m.type !== "pilates" && m.partner?.photos && m.partner.photos.length > 1 && <PartnerGallery photos={m.partner.photos} name={m.name} s={s} />}

      {/* D184: a Pilates studio's own content — classes & packages 2/3, studio facts + videos & photos 1/3. */}
      {m.type === "pilates" && m.partner ? (<>
        <div className="grid gap-5 md:grid-cols-3" data-testid="pilates-public">
          <div className="min-w-0 md:col-span-2">
            <PilatesClasses p={m.partner} s={s} name={m.name} est={previewing ? undefined : overlayId ?? undefined} isSample={m.isSample} researched={m.offerings.length ? <OfferingList items={m.offerings} s={s} testid={offeringTestId} thumb={thumb} /> : undefined} />
          </div>
          <div className="min-w-0 space-y-5">
            <PilatesStudioFacts p={m.partner} s={s} />
            <BusinessQa items={m.partner.qa} s={s} locale={locale} />
            <PilatesMedia p={m.partner} s={s} name={m.name} />
          </div>
        </div>
        {(media || children) && <div className="min-w-0 space-y-4" data-testid="profile-media">{media}{children}</div>}
      </>) : (
      /* D147: Videos 2/3 on the left, the Menu 1/3 on the right (under the map). */
      <div className="grid gap-5 md:grid-cols-3">
        {media || children ? (
          <div className="min-w-0 space-y-4 md:col-span-2" data-testid="profile-media">
            {media}
            {children}
          </div>
        ) : null}
        <section className="min-w-0 self-start rounded-3xl border border-line/80 bg-paper p-4 md:col-start-3 md:p-5" data-testid="section-profile-offerings">
          <h2 className="mb-1 font-display text-2xl text-forest">{loc(def.offeringsTitle, locale)}</h2>
          {m.partner && (m.partner.offers.length > 0 || m.partner.walkIn || m.partner.zalo) && <PartnerOffers p={m.partner} s={s} locale={locale} />}
          <OfferingList items={m.offerings} s={s} testid={offeringTestId} thumb={thumb} />
        </section>
      </div>
      )}
      <div className="grid gap-5 md:grid-cols-3" data-testid="profile-details">
        <div className="min-w-0">
          <div className="rounded-3xl border border-line/80 bg-paper p-5" data-testid="hours-panel">
            <h3 className="mb-2 flex items-center gap-2 font-display text-lg"><Clock className="size-4" /> {s.openingHours}</h3>
            {m.hours ? (
              <dl className="grid grid-cols-[44px_1fr] gap-y-0.5 text-sm">
                {DAYS.map((k) => <div key={k} className="contents"><dt className="text-muted">{s.days[k]}</dt><dd>{m.hours![k].length ? m.hours![k].map((x) => x.join("–")).join(", ") : "—"}</dd></div>)}
              </dl>
            ) : <p className="text-sm text-muted">{s.hoursUnknown}</p>}
            <p className="mt-2 text-[11px] text-muted">{s.timezone}</p>
          </div>
        </div>
        <div className="min-w-0 space-y-4">
          {/* D148: no Sources panel on the page — sources and check dates stay in the data and Admin. */}
          <div className="space-y-2 rounded-3xl border border-line/80 bg-paper p-5 text-sm" data-testid="profile-footer-actions">
            {/* Fictional sample venues have nothing real to correct. */}
            <ReportButton target={{ establishmentId: m.id, establishmentName: m.name, experience: def.experience }} disabled={m.isSample} />
            {/* D99/D101: no claim link on a page with a published owner, or for the account that already manages it. */}
            {m.partner || manages ? null : supabaseEnabled && !m.isSample
              ? <Link href={`/partner/join/?id=${encodeURIComponent(m.id)}`} className="flex items-center justify-between gap-2 font-medium text-forest" data-testid="action-claim"><span className="flex items-center gap-2"><Store className="size-4" aria-hidden /> {s.claim}</span><span aria-hidden>›</span></Link>
              : <div className="flex items-center justify-between gap-2 opacity-70" data-testid="action-claim" aria-disabled><span className="flex items-center gap-2"><Store className="size-4" aria-hidden /> {s.claim}</span><Badge tone="outline">{s.soon}</Badge></div>}
          </div>
        </div>
        {/* D191: Q&A from the business (the Pilates layout shows it in the right column instead). */}
        {m.type !== "pilates" && m.partner?.qa?.length ? <div className="min-w-0"><BusinessQa items={m.partner.qa} s={s} locale={locale} /></div> : null}
      </div>
    </article>
  );
}
