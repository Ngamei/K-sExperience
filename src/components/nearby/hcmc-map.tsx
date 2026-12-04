"use client";
import { useEffect, useRef, useState } from "react";
import type { Map as MLMap, Marker as MLMarker, StyleSpecification } from "maplibre-gl";
import Supercluster from "supercluster";
import type { Restaurant } from "@/lib/data/schema";
import type { LngLat } from "@/lib/geo/geo";
import { getDestination, type Destination } from "@/lib/places/destinations";
import { CLUSTER_MAX_ZOOM, CLUSTER_RADIUS_PX, fanOffsets, groupSharedPins, isApproximatePin } from "@/lib/geo/pin-groups";
import { useT } from "@/lib/i18n/use-t";
import { dishSvg } from "@/components/food/illustrations";
import { fillP, promotionDict } from "@/lib/i18n/promotion-dict";

/**
 * HCMC establishment map. Uses an optional street basemap (NEXT_PUBLIC_BASEMAP_STYLE_URL,
 * default OpenFreeMap Positron — free, no key). If it can't be reached (offline preview),
 * falls back to a local style showing the HCMC administrative boundary only.
 */
const BASEMAP = process.env.NEXT_PUBLIC_BASEMAP_STYLE_URL ?? "https://tiles.openfreemap.org/styles/positron";

async function loadStyle(): Promise<{ style: StyleSpecification | string; basemap: boolean }> {
  const local: StyleSpecification = { version: 8, sources: {}, layers: [{ id: "bg", type: "background", paint: { "background-color": "#EEF1EA" } }] };
  if (!BASEMAP || BASEMAP === "none") return { style: local, basemap: false };
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3500);
    const r = await fetch(BASEMAP, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!r.ok) throw new Error();
    return { style: (await r.json()) as StyleSpecification, basemap: true };
  } catch {
    return { style: local, basemap: false };
  }
}

/** Shared HCMC establishment map (Food Nearby and every other module's map slot). */
export interface MarkerVisual { svg: string; accent: string }
/** PROMO-06 (D203): an ad shown in the list, pinned on the map as a labelled callout. Callers memoise the array. */
export interface MapAd { id: string; name: string; coordinates: LngLat; onOpen: () => void }

export function HcmcMap({ venues, origin, selected, onSelect, marker, photo, art, radiusKm, destination = getDestination("vn-hcmc"), ads }: {
  venues: Pick<Restaurant, "id" | "name" | "isSample" | "coordinates" | "coordinatePrecision">[]; origin: LngLat; selected: string | null; onSelect: (id: string) => void;
  /** Experience-specific marker art per venue (shared engine modules); Food keeps its dot markers. */
  marker?: (id: string) => MarkerVisual;
  /** Food photo for a venue's pin (Food Nearby); a pin without one, or whose image fails, keeps the dot. */
  photo?: (id: string) => { url: string; label: string } | null;
  /** Our own dish illustration for a venue without a photo (Food Nearby); defaults to the noodle-bowl illustration. */
  art?: (id: string) => string | null;
  /** When set, the map frames this radius around the origin (Nearby's distance filter). */
  radiusKm?: number | null;
  /** D183 — whose city outline and centre to show (defaults to Ho Chi Minh City; other modules are HCMC-only). */
  destination?: Destination;
  /**
   * PROMO-06 (D203): the ads shown in the list (top slot + "Gợi ý tuần này"), each as a "Quảng cáo / Sponsored" callout
   * standing above its point — never clustered, never replacing the place's own pin (organic pins stay as they are).
   */
  ads?: MapAd[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const mlRef = useRef<typeof import("maplibre-gl") | null>(null);
  const markers = useRef<MLMarker[]>([]);
  const [ready, setReady] = useState(false);
  const [basemap, setBasemap] = useState(false);
  // Whole zoom level of the map: markers are re-clustered when it changes (zoomed out, nearby pins merge).
  const [zoomLevel, setZoomLevel] = useState<number | null>(null);
  const { locale } = useT();
  const onSelectRef = useRef(onSelect);
  const markerRef = useRef(marker);
  const photoRef = useRef(photo);
  const artRef = useRef(art);
  useEffect(() => { onSelectRef.current = onSelect; markerRef.current = marker; photoRef.current = photo; artRef.current = art; });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [ml, { style, basemap }, boundary] = await Promise.all([
        import("maplibre-gl"),
        loadStyle(),
        fetch(destination.geo.city).then((r) => r.json()),
      ]);
      if (cancelled || !ref.current) return;
      ml.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
      mlRef.current = ml;
      setBasemap(basemap);
      const map = new ml.Map({ container: ref.current, style, center: destination.id === "vn-hcmc" && !basemap ? [106.75, 10.75] : destination.cityCenter, zoom: basemap ? 11.5 : destination.id === "vn-hcmc" ? 8.3 : 10, minZoom: 8, maxZoom: 17, attributionControl: { compact: true } });
      map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      map.on("load", () => {
        // CC BY 3.0 IGO credit for the district-level HCMC outline (D166).
        const credit = destination.id === "vn-hcmc" ? "HCMC boundary: OCHA / Government of Viet Nam via geoBoundaries (CC BY 3.0 IGO)" : `${destination.city.en} boundary: geoBoundaries · © OpenStreetMap contributors (ODbL)`;
        map.addSource("hcmc", { type: "geojson", data: boundary, attribution: credit });
        map.addLayer({ id: "hcmc-fill", type: "fill", source: "hcmc", paint: { "fill-color": "#BAC8B5", "fill-opacity": basemap ? 0.12 : 0.55 } });
        map.addLayer({ id: "hcmc-line", type: "line", source: "hcmc", paint: { "line-color": "#294C3D", "line-width": 1.6, "line-dasharray": [2, 1.5] } });
        setZoomLevel(Math.floor(map.getZoom()));
        setReady(true);
      });
      map.on("zoomend", () => setZoomLevel(Math.floor(map.getZoom())));
      mapRef.current = map;
    })();
    return () => { cancelled = true; mapRef.current?.remove(); mapRef.current = null; };
  }, [destination]);

  useEffect(() => {
    const map = mapRef.current;
    const ml = mlRef.current;
    if (!ready || !map || !ml) return;
    markers.current.forEach((m) => m.remove());
    const originEl = document.createElement("div");
    originEl.className = "size-4 rounded-full border-2 border-white bg-[#3b82f6] shadow";
    markers.current = [new ml.Marker({ element: originEl }).setLngLat(origin).addTo(map)];
    type V = (typeof venues)[number];
    const approxLabel = locale === "vi" ? "vị trí gần đúng" : "approximate location";
    // D119: a map-pin (teardrop) marker — white pin whose round head holds the food photo, or, with no photo, our own
    // original dish illustration (src/components/food/illustrations.ts — no third-party map icons). Selected:
    // terracotta pin, larger, on top. Street-level (approximate): dashed outline.
    const single = (v: V, at: LngLat, offset: [number, number] = [0, 0]) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "dish-marker block";
      el.dataset.testid = "venue-marker";
      el.dataset.id = v.id;
      const sel = v.id === selected;
      if (sel) { el.dataset.selected = "1"; el.style.zIndex = "3"; }
      const approx = isApproximatePin(v);
      if (approx) el.dataset.approx = "1";
      // Inner wrapper carries the scale (MapLibre owns the button's own transform for positioning).
      const pin = document.createElement("span");
      pin.className = `relative block h-[72px] w-[56px] origin-bottom drop-shadow-md transition-transform ${sel ? "scale-125" : ""}`;
      pin.innerHTML = `<svg class="absolute inset-0" width="56" height="72" viewBox="0 0 44 56" aria-hidden="true"><path d="M22 54 L9.5 36.5 A19 19 0 1 1 34.5 36.5 Z" fill="${sel ? "#B66B50" : "#FFFFFF"}" stroke="${approx ? "#294C3D" : sel ? "#B66B50" : "#E4DFD2"}" stroke-width="${approx ? 1.6 : 1}" ${approx ? 'stroke-dasharray="3 2.5"' : ""} stroke-linejoin="round"></path></svg>`;
      const head = document.createElement("span");
      head.className = "absolute left-[7.5px] top-[7.5px] flex size-[41px] items-center justify-center overflow-hidden rounded-full bg-[#FBF7EE] text-[11px] font-bold text-[#294C3D]";
      const vis = markerRef.current?.(v.id);
      const pic = !vis && !v.isSample ? photoRef.current?.(v.id) : null;
      const fallback = () => { head.dataset.testid = "venue-marker-dish-art"; head.innerHTML = v.isSample ? "S" : artRef.current?.(v.id) ?? dishSvg("noodle-soup", 32); };
      if (pic) {
        // Built with DOM APIs (not markup) so a URL can never inject HTML; a failed image falls back to fork-and-knife.
        head.dataset.testid = "venue-marker-photo";
        const img = document.createElement("img");
        img.src = pic.url; img.alt = ""; img.loading = "lazy"; img.decoding = "async";
        img.className = "size-full object-cover";
        img.onerror = fallback;
        head.appendChild(img);
        el.title = `${v.name} — ${pic.label}`;
      } else if (vis) {
        head.dataset.testid = "venue-marker-art";
        head.style.boxShadow = `inset 0 0 0 2px ${vis.accent}`;
        head.innerHTML = vis.svg;
        el.title = v.name;
      } else {
        fallback();
        el.title = v.name;
      }
      pin.appendChild(head);
      el.appendChild(pin);
      if (approx) el.title += ` (${approxLabel})`;
      el.setAttribute("aria-label", el.title);
      el.onclick = () => onSelectRef.current(v.id);
      markers.current.push(new ml.Marker({ element: el, anchor: "bottom", offset }).setLngLat(at).addTo(map));
    };
    // D119: places on (almost) the same point — usually street-level geocodes of different house numbers — are
    // spread on a small ring around that point (fanOffsets).
    const fan = (g: { coordinates: LngLat; venues: V[] }) => {
      const offs = fanOffsets(g.venues.length, 62);
      g.venues.forEach((v, i) => single(v, g.coordinates, offs[i]));
    };
    // D176: zoomed out, pins that would overlap on screen merge into one cluster (count + up to 3 photos); tapping it
    // zooms in until they separate. From CLUSTER_MAX_ZOOM + 1 every place has its own pin again. The group holding
    // the selected place is never clustered.
    const groups = groupSharedPins(venues);
    const free = groups.filter((g) => !g.venues.some((v) => v.id === selected));
    groups.filter((g) => !free.includes(g)).forEach(fan);
    const index = new Supercluster<{ gi: number }>({ radius: CLUSTER_RADIUS_PX, maxZoom: CLUSTER_MAX_ZOOM, minPoints: 2 });
    index.load(free.map((g, gi) => ({ type: "Feature" as const, properties: { gi }, geometry: { type: "Point" as const, coordinates: g.coordinates } })));
    const z = zoomLevel ?? Math.floor(map.getZoom());
    for (const c of index.getClusters([-180, -85, 180, 85], z)) {
      const props = c.properties as { gi?: number; cluster?: boolean; cluster_id?: number; point_count?: number };
      if (!props.cluster) { fan(free[props.gi!]); continue; }
      const leaves = index.getLeaves(props.cluster_id!, Infinity).flatMap((l) => free[(l.properties as { gi: number }).gi].venues);
      const el = document.createElement("button");
      el.type = "button";
      el.className = "dish-marker relative flex items-center";
      el.dataset.testid = "venue-cluster";
      el.dataset.count = String(leaves.length);
      el.dataset.ids = leaves.map((v) => v.id).join(" ");
      el.setAttribute("aria-label", locale === "vi" ? `${leaves.length} địa điểm — phóng to` : `${leaves.length} places — zoom in`);
      el.title = el.getAttribute("aria-label")!;
      const row = document.createElement("span");
      row.className = "flex -space-x-4";
      for (const v of leaves.slice(0, 3)) {
        const head = document.createElement("span");
        head.className = "flex size-11 items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-[#FBF7EE] shadow-md";
        const pic = !v.isSample ? photoRef.current?.(v.id) : null;
        const vis = markerRef.current?.(v.id);
        const art = () => { head.dataset.testid = vis ? "venue-cluster-art" : "venue-cluster-dish-art"; head.innerHTML = vis?.svg ?? artRef.current?.(v.id) ?? dishSvg("noodle-soup", 28); };
        if (pic) {
          // DOM APIs only (a URL can never inject HTML); a failed image falls back to our dish illustration.
          const img = document.createElement("img");
          img.src = pic.url; img.alt = ""; img.loading = "lazy"; img.decoding = "async"; img.className = "size-full object-cover";
          img.onerror = art;
          head.appendChild(img);
        } else art();
        row.appendChild(head);
      }
      const badge = document.createElement("span");
      badge.className = "absolute -right-2 -top-2 min-w-6 rounded-full bg-[#294C3D] px-1.5 text-center text-[12px] font-semibold leading-6 text-[#F8F5EE] shadow";
      badge.textContent = String(leaves.length);
      el.replaceChildren(row, badge);
      const [lng, lat] = c.geometry.coordinates as LngLat;
      el.onclick = () => map.easeTo({ center: [lng, lat], zoom: Math.min(index.getClusterExpansionZoom(props.cluster_id!) + 0.2, 17), duration: 500 });
      markers.current.push(new ml.Marker({ element: el }).setLngLat([lng, lat]).addTo(map));
    }
    // PROMO-06 (D203): ad callouts last, on top. A dark label pill on a stem ending in a dot at the place's point, tall
    // enough to stand above the place's own pin. Text via textContent only (a name can never inject HTML). Opening it
    // counts as a tap on the ad (the caller's onOpen), exactly like tapping the ad's card.
    const pd = promotionDict(locale);
    for (const a of ads ?? []) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "dish-marker flex flex-col items-center";
      el.dataset.testid = "sponsored-marker";
      el.dataset.id = a.id;
      el.style.zIndex = "4";
      const pill = document.createElement("span");
      pill.className = "flex max-w-[190px] items-center gap-1.5 rounded-full bg-charcoal py-1 pl-1 pr-2.5 text-[11px] font-semibold text-paper shadow-md";
      const tag = document.createElement("span");
      tag.className = "shrink-0 rounded-full bg-paper px-1.5 text-[10px] font-bold text-charcoal";
      tag.dataset.testid = "sponsored-marker-label";
      tag.textContent = pd.adPin;
      const name = document.createElement("span");
      name.className = "truncate";
      name.textContent = a.name;
      pill.append(tag, name);
      const stem = document.createElement("span");
      stem.className = "block h-[46px] w-[2px] bg-charcoal/70";
      const dot = document.createElement("span");
      dot.className = "block size-2.5 rounded-full border-2 border-white bg-charcoal";
      el.append(pill, stem, dot);
      el.title = fillP(pd.adPinOpen, { name: a.name });
      el.setAttribute("aria-label", el.title);
      el.onclick = (ev) => { ev.stopPropagation(); a.onOpen(); };
      markers.current.push(new ml.Marker({ element: el, anchor: "bottom", offset: [0, 5] }).setLngLat(a.coordinates).addTo(map));
    }
  }, [ready, venues, origin, selected, locale, zoomLevel, ads]);

  // A place chosen from the list whose pin is off-screen: glide the map to it (D119).
  useEffect(() => {
    const map = mapRef.current;
    const v = selected ? venues.find((x) => x.id === selected) : undefined;
    if (!ready || !map || !v) return;
    if (!map.getBounds().contains(v.coordinates)) map.easeTo({ center: v.coordinates, duration: 500 });
  }, [ready, selected, venues]);

  // Frame the chosen radius around the origin (Nearby): ~1 km at street level, 3–5 km a few neighbourhoods.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !radiusKm) return;
    const dLat = radiusKm / 111.32, dLng = radiusKm / (111.32 * Math.cos((origin[1] * Math.PI) / 180));
    map.fitBounds([[origin[0] - dLng, origin[1] - dLat], [origin[0] + dLng, origin[1] + dLat]], { padding: 24, maxZoom: 16.5, duration: 600 });
  }, [ready, radiusKm, origin]);

  return (
    <div className="relative h-full w-full" data-testid="hcmc-map" data-radius-km={radiusKm ?? ""} data-basemap={basemap ? "1" : "0"}>
      <div ref={ref} className="h-full w-full" />
      {ready && !basemap && (
        <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-paper/90 px-3 py-1 text-[11px] text-muted shadow-sm">Offline map: {destination.city.en} boundary only (street basemap unavailable)</p>
      )}
    </div>
  );
}
