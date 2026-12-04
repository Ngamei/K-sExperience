"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, Bookmark, MapPin, Map as MapIcon, Share2, Store } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useT } from "@/lib/i18n/use-t";
import { useDestination } from "@/lib/places/use-destination";
import { useShowSamples, useUser } from "@/lib/store/user";
import { DEV_DATA } from "@/lib/env";
import { useFilters } from "@/lib/store/filters";
import { OriginSelect } from "@/components/food/origin-select";
import { haversineKm } from "@/lib/geo/geo";
import { isOpenAt } from "@/lib/food/hours";
import { restaurantMatches, toggleIn } from "@/lib/food/filters";
import { lbl, VENUE_LABELS } from "@/lib/i18n/labels";
import { PRICE_RANGES, VENUE_TYPES } from "@/lib/data/schema";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Leaf } from "lucide-react";
import { VegBadge, useVegLevels } from "@/components/food/veg-badge";
import { VEG_LABEL, type VegLevel } from "@/lib/food/vegetarian";
import { Badge } from "@/components/ui/badge";
import { SampleBadge } from "@/components/food/badges";
import { useBrowseAvailability, useFoodData } from "@/components/food/food-data";
import { venuePinPhoto, autoRadiusKm } from "@/lib/food/nearby";
import { isApproximatePin } from "@/lib/geo/pin-groups";
import { dishSvg } from "@/components/food/illustrations";
import type { Restaurant } from "@/lib/data/schema";
import { useRouter } from "next/navigation";
import { SponsoredCard, WeeklyPicksBlock, tapAd, useSponsored, useWeeklyPicks } from "@/components/business/sponsored-card";
import { insertSponsored, withWeeklyBlock, type SponsoredPick } from "@/lib/promotion/sponsored";
import type { MapAd } from "./hcmc-map";

const HcmcMap = dynamic(() => import("./hcmc-map").then((m) => m.HcmcMap), { ssr: false, loading: () => <div className="h-full w-full bg-sea" /> });

export function NearbyView() {
  const { t, locale } = useT();
  const dest = useDestination();
  const { dishById } = useFoodData();
  const availability = useBrowseAvailability();
  const showSamples = useShowSamples();
  const setShowSamples = useUser((s) => s.setShowSamples);
  const filters = useFilters((s) => s.filters);
  const set = useFilters((s) => s.set);
  const origin = useFilters((s) => s.originCoords);
  const [selected, setSelected] = useState<string | null>(null);
  const now = useMemo(() => new Date(), []);
  // Nearby keeps its own radius (the Catalogue's distance filter is separate): undefined = automatic
  // (1 km, widened to 3 km when fewer than 5 places are that close), null = all of HCMC.
  const [chosenKm, setChosenKm] = useState<number | null | undefined>(undefined);
  // D171: vegetarian filter — "only" = vegetarian restaurants; "any" = vegetarian restaurants + places with vegetarian dishes.
  const veg = useVegLevels();
  const [vegFilter, setVegFilter] = useState<"only" | "any" | null>(null);

  const all = useMemo(() => {
    const f = { ...filters, maxDistanceKm: null };
    return [...availability.restaurants.values()]
      .filter((r) => restaurantMatches(r, f, { availability, saved: new Set(), tried: new Set(), origin, now }))
      .filter((r) => !vegFilter || (vegFilter === "only" ? veg.get(r.id) === "only" : veg.has(r.id)))
      .map((r) => ({ r, km: haversineKm(origin, r.coordinates) }))
      .sort((a, b) => a.km - b.km);
  }, [availability, filters, origin, now, veg, vegFilter]);
  const radiusKm = chosenKm === undefined ? autoRadiusKm(all.map((v) => v.km)) : chosenKm;
  const venues = useMemo(() => (radiusKm === null ? all : all.filter((v) => v.km <= radiusKm)), [all, radiusKm]);
  // D119: the place tapped on the map moves to the top of the list.
  const listed = useMemo(() => {
    const i = venues.findIndex((v) => v.r.id === selected);
    return i > 0 ? [venues[i], ...venues.slice(0, i), ...venues.slice(i + 1)] : venues;
  }, [venues, selected]);
  // D190: at most one labelled ad, inserted first (never while a place is selected); the organic order is unchanged.
  const sponsored = useSponsored("nearby", "food", { lat: origin[1], lon: origin[0] }, !selected);
  // PROMO-06 (D200): this week's weekly-slot holders as a "Gợi ý tuần này" block further down (asked once the top slot
  // has settled, without the business already shown first); hidden with the top ad while a place is selected.
  const weekly = useWeeklyPicks("nearby", "food", { lat: origin[1], lon: origin[0] }, sponsored.data?.establishment_id ?? null, !selected && !sponsored.isPending);
  const rows = useMemo(() => withWeeklyBlock(insertSponsored(listed, selected || !sponsored.data ? [] : [sponsored.data]), selected ? [] : weekly.data ?? []),
    [listed, selected, sponsored.data, weekly.data]);
  // The ads actually in the list also stand on the map, labelled; opening one counts as a tap, like its card.
  const router = useRouter();
  const mapAds = useMemo<MapAd[]>(() => rows.flatMap((r): SponsoredPick[] => (r.kind === "ad" ? [r.ad] : r.kind === "weekly" ? r.ads : []))
    .map((ad): MapAd => ({ id: ad.establishment_id, name: ad.name, coordinates: [ad.lon, ad.lat], onOpen: () => { tapAd(ad, "nearby"); router.push(`/places/${ad.establishment_id}/`); } })),
  [rows, router]);
  const photoFor = useMemo(() => (id: string) => venuePinPhoto(availability.linksByRestaurant.get(id) ?? [], dishById), [availability, dishById]);
  // No photo → our own illustration of the venue's first dish (never a third-party map icon).
  const artFor = useMemo(() => (id: string, px = 32) => {
    const d = (availability.linksByRestaurant.get(id) ?? []).map((l) => dishById.get(l.dishId)).find(Boolean);
    return dishSvg(d?.dishType ?? "noodle-soup", px);
  }, [availability, dishById]);
  // Selecting a place (pin or card) puts its card first; bring the top of the list back into view.
  const listRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!selected) return;
    listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [selected]);

  return (
    <div className="flex h-full flex-col lg:flex-row">
      <div className="relative h-[60%] shrink-0 lg:h-full lg:flex-1 lg:border-r lg:border-line">
        <HcmcMap venues={venues.map((v) => v.r)} origin={origin} selected={selected} onSelect={setSelected} photo={photoFor} art={artFor} radiusKm={radiusKm} destination={dest} ads={mapAds} />
      </div>
      <section ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-2 lg:max-w-xl lg:px-6 lg:py-6">
        {/* D136: on phones the title is for screen readers only and the filters are one compact scrolling strip, so the map gets more room. */}
        <h1 className="sr-only font-display text-3xl text-forest lg:not-sr-only lg:block">{t("nearby.title")}</h1>
        <p className="mt-1 hidden text-sm text-muted lg:block">{t("nearby.subtitle")}</p>
        <div className="space-y-1.5 lg:mt-4 lg:space-y-2" data-testid="nearby-filters">
          <div className="no-scrollbar -mx-3 flex items-center gap-1.5 overflow-x-auto px-3 lg:mx-0 lg:flex-wrap lg:gap-2 lg:overflow-visible lg:px-0">
            <OriginSelect testid="nearby-origin" autoLocate compact />
            {[1, 3, 5].map((km) => <Chip key={km} active={radiusKm === km} onClick={() => setChosenKm(km)} data-testid={`nearby-km-${km}`}>≤ {km} km</Chip>)}
            <Chip active={radiusKm === null} onClick={() => setChosenKm(null)} data-testid="nearby-km-all">{locale === "vi" ? "Tất cả" : "All"}</Chip>
            <Chip active={filters.openNow} onClick={() => set({ openNow: !filters.openNow })}>{t("filters.openNow")}</Chip>
            <Chip active={vegFilter === "only"} onClick={() => setVegFilter((v) => (v === "only" ? null : "only"))} data-testid="nearby-veg-only"><Leaf className="size-3.5" /> {VEG_LABEL.only[locale]}</Chip>
            <Chip active={vegFilter === "any"} onClick={() => setVegFilter((v) => (v === "any" ? null : "any"))} data-testid="nearby-veg-any"><Leaf className="size-3.5" /> {VEG_LABEL.options[locale]}</Chip>
          </div>
          <div className="no-scrollbar -mx-3 flex gap-1.5 overflow-x-auto px-3 lg:mx-0 lg:gap-2 lg:px-0">
            {PRICE_RANGES.map((p) => <Chip key={p} active={filters.budget.includes(p)} onClick={() => set({ budget: toggleIn(filters.budget, p) })}>{p}</Chip>)}
            {VENUE_TYPES.map((v) => <Chip key={v} active={filters.venueTypes.includes(v)} onClick={() => set({ venueTypes: toggleIn(filters.venueTypes, v) })}>{lbl(VENUE_LABELS, v, locale)}</Chip>)}
          </div>
        </div>

        {venues.length === 0 && availability.restaurants.size > 0 ? (
          // KEX-08: places exist but the filters hide them — never "no verified establishments".
          <div className="mt-6 rounded-3xl border border-dashed border-line bg-paper p-6 text-center" data-testid="nearby-empty" data-kind="too-narrow">
            <Store className="mx-auto size-8 text-muted" />
            <h2 className="mt-2 font-display text-xl">{t("nearby.emptyFiltered")}</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{t("nearby.emptyFilteredBody", { n: availability.restaurants.size })}</p>
            <Button className="mt-4" variant="outline" onClick={() => { setChosenKm(null); setVegFilter(null); set({ maxDistanceKm: null, openNow: false, budget: [], venueTypes: [] }); }} data-testid="nearby-clear-filters">{t("nearby.clearFilters")}</Button>
          </div>
        ) : venues.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-line bg-paper p-6 text-center" data-testid="nearby-empty" data-kind="no-venues">
            <Store className="mx-auto size-8 text-muted" />
            <h2 className="mt-2 font-display text-xl">{t("nearby.empty")}</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{t("nearby.emptyBody")}</p>
            {DEV_DATA && !showSamples && <Button className="mt-4" variant="outline" onClick={() => setShowSamples(true)} data-testid="enable-samples">{t("nearby.enableSamples")}</Button>}
          </div>
        ) : (
          <ul className="mt-2.5 grid gap-2.5 lg:mt-5" data-testid="venue-list">
            {rows.map((row) => {
              if (row.kind === "weekly") return (
                <li key="weekly-picks" data-sponsored="1">
                  <WeeklyPicksBlock ads={row.ads} placement="nearby" href={(ad) => `/places/${ad.establishment_id}/`} km={(ad) => haversineKm(origin, [ad.lon, ad.lat])} />
                </li>
              );
              if (row.kind === "ad") return (
                <li key={`ad-${row.ad.establishment_id}`} data-sponsored="1">
                  <SponsoredCard ad={row.ad} placement="nearby" href={`/places/${row.ad.establishment_id}/`} km={haversineKm(origin, [row.ad.lon, row.ad.lat])} />
                </li>
              );
              const { r, km } = row.item;
              const ls = availability.linksByRestaurant.get(r.id) ?? [];
              const open = isOpenAt(r.openingHours, now);
              return (
                <li key={r.id} data-venue-id={r.id}>
                  {selected === r.id ? <SelectedCard r={r} veg={veg.get(r.id)} km={km} open={open} photo={photoFor(r.id)} art={artFor(r.id, 84)} dishes={ls.map((l) => dishById.get(l.dishId)?.nameVi).filter((x): x is string => !!x)} /> : (
                  <button type="button" onClick={() => setSelected(r.id)} aria-label={`${r.name} — ${t("nearby.showOnMap")}`}
                    className="flex w-full gap-3 rounded-2xl border border-line/80 bg-paper p-3 text-left transition hover:border-forest/30" data-testid="venue-card">
                    <Thumb photo={photoFor(r.id)} art={artFor(r.id, 64)} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5"><span className="font-medium">{r.name}</span>{r.isSample && <SampleBadge />}<VegBadge level={veg.get(r.id)} /></div>
                          <p className="text-xs text-muted"><MapPin className="mr-0.5 inline size-3" />{r.neighbourhood} · {lbl(VENUE_LABELS, r.venueType, locale)}{r.priceRange ? ` · ${r.priceRange}` : ""}</p>
                        </div>
                        <div className="shrink-0 text-right text-xs">
                          <div className="font-semibold">{t("nearby.km", { n: km.toFixed(1) })}</div>
                          <div className={open ? "text-forest" : "text-muted"}>{open === null ? t("place.hoursUnknown") : open ? t("place.openNow") : t("place.closed")}</div>
                        </div>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {ls.map((l) => <Badge key={l.dishId} tone={l.status === "source-listed" ? "ochre" : l.status === "temporarily-unavailable" ? "warn" : "forest"}>{dishById.get(l.dishId)?.nameVi}</Badge>)}
                      </div>
                    </div>
                  </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

/** D119 — the place tapped on the map: a slightly larger card with its address and quick actions. */
function SelectedCard({ r, veg, km, open, photo, art, dishes }: {
  r: Restaurant; veg?: VegLevel; km: number; open: boolean | null; photo: { url: string; label: string } | null; art: string; dishes: string[];
}) {
  const { t } = useT();
  const saved = useUser((s) => s.savedVenues.includes(r.id));
  const toggleSavedVenue = useUser((s) => s.toggleSavedVenue);
  const [copied, setCopied] = useState(false);
  const mapsUrl = r.googleMapsUrl ?? `https://www.google.com/maps/search/?api=1&query=${r.coordinates[1]},${r.coordinates[0]}`;
  const share = async () => {
    const url = `${window.location.origin}/places/${r.id}/`;
    try {
      if (navigator.share) await navigator.share({ title: r.name, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    } catch { /* cancelled or blocked */ }
  };
  const pill = "inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition";
  const quiet = `${pill} border border-line text-forest hover:border-forest/50`;
  return (
    <article className="flex gap-3.5 rounded-2xl border-2 border-terracotta bg-paper p-3.5 shadow-[0_6px_18px_rgba(182,107,80,0.18)]" data-testid="venue-card" data-selected="1">
      <Thumb photo={photo} art={art} big />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="truncate text-lg font-semibold">{r.name}</h2>
          <span className="shrink-0 text-sm font-semibold text-forest">{t("nearby.km", { n: km.toFixed(1) })}</span>
        </div>
        {veg && <div className="mt-0.5"><VegBadge level={veg} /></div>}
        <p className="text-xs text-charcoal/80" data-testid="selected-address">{r.address}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {dishes.map((d) => <Badge key={d} tone="ochre">{d}</Badge>)}
          {isApproximatePin(r) && <span className="rounded-full border border-dashed border-muted/60 px-2 py-0.5 text-[11px] text-muted" title={t("nearby.approxHint")} data-testid="approx-pin">{t("nearby.approx")}</span>}
          <span className={`px-1 text-[11px] ${open ? "text-forest" : "text-muted"}`}>{open === null ? t("place.hoursUnknown") : open ? t("place.openNow") : t("place.closed")}</span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <Link href={`/places/${r.id}/`} className={`${pill} bg-forest text-white hover:bg-forest/90`} data-testid="selected-view">{t("nearby.view")} <ArrowRight className="size-3.5" /></Link>
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={quiet} data-testid="selected-maps"><MapIcon className="size-3.5" /> {t("nearby.maps")}</a>
          <button type="button" onClick={() => toggleSavedVenue(r.id)} aria-pressed={saved} disabled={r.isSample} className={`${quiet} disabled:opacity-50`} data-testid="selected-save"><Bookmark className={`size-3.5 ${saved ? "fill-current" : ""}`} /> {saved ? t("nearby.saved") : t("nearby.save")}</button>
          <button type="button" onClick={share} className={quiet} data-testid="selected-share"><Share2 className="size-3.5" /> <span aria-live="polite">{copied ? t("nearby.copied") : t("nearby.share")}</span></button>
        </div>
      </div>
    </article>
  );
}

/** A venue's picture in the list: its food photo, or our own dish illustration when there is none. */
function Thumb({ photo, art, big }: { photo: { url: string; label: string } | null; art: string; big?: boolean }) {
  const [ok, setOk] = useState(true);
  return (
    <span className={`block shrink-0 overflow-hidden rounded-xl bg-[#FBF7EE] ${big ? "size-28" : "size-20"}`} title={photo?.label} data-testid="venue-thumb">
      {/* eslint-disable-next-line @next/next/no-img-element -- remote licensed photo, same as the map pins */}
      {photo && ok ? <img src={photo.url} alt="" loading="lazy" className="size-full object-cover" onError={() => setOk(false)} />
        : <span className="flex size-full items-center justify-center" data-testid="venue-thumb-art" dangerouslySetInnerHTML={{ __html: art }} />}
    </span>
  );
}
