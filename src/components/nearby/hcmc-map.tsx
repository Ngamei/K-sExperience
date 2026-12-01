"use client";
import { useEffect, useRef, useState } from "react";
import type { Map as MLMap, Marker as MLMarker, StyleSpecification } from "maplibre-gl";
import type { Restaurant } from "@/lib/data/schema";
import type { LngLat } from "@/lib/geo/geo";
import { HCMC_CENTER } from "@/lib/food/hcmc";
import { fanOffsets, groupSharedPins, isApproximatePin } from "@/lib/geo/pin-groups";
import { useT } from "@/lib/i18n/use-t";
import { dishSvg } from "@/components/food/illustrations";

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

export function HcmcMap({ venues, origin, selected, onSelect, marker, photo, art, radiusKm }: {
  venues: Pick<Restaurant, "id" | "name" | "isSample" | "coordinates" | "coordinatePrecision">[]; origin: LngLat; selected: string | null; onSelect: (id: string) => void;
  /** Experience-specific marker art per venue (shared engine modules); Food keeps its dot markers. */
  marker?: (id: string) => MarkerVisual;
  /** Food photo for a venue's pin (Food Nearby); a pin without one, or whose image fails, keeps the dot. */
  photo?: (id: string) => { url: string; label: string } | null;
  /** Our own dish illustration for a venue without a photo (Food Nearby); defaults to the noodle-bowl illustration. */
  art?: (id: string) => string | null;
  /** When set, the map frames this radius around the origin (Nearby's distance filter). */
  radiusKm?: number | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const mlRef = useRef<typeof import("maplibre-gl") | null>(null);
  const markers = useRef<MLMarker[]>([]);
  const [ready, setReady] = useState(false);
  const [basemap, setBasemap] = useState(false);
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
        fetch("/geo/hcmc.json").then((r) => r.json()),
      ]);
      if (cancelled || !ref.current) return;
      ml.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
      mlRef.current = ml;
      setBasemap(basemap);
      const map = new ml.Map({ container: ref.current, style, center: basemap ? HCMC_CENTER : [106.75, 10.75], zoom: basemap ? 11.5 : 8.3, minZoom: 8, maxZoom: 17, attributionControl: { compact: true } });
      map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      map.on("load", () => {
        // CC BY 3.0 IGO credit for the district-level HCMC outline (D154).
        map.addSource("hcmc", { type: "geojson", data: boundary, attribution: "HCMC boundary: OCHA / Government of Viet Nam via geoBoundaries (CC BY 3.0 IGO)" });
        map.addLayer({ id: "hcmc-fill", type: "fill", source: "hcmc", paint: { "fill-color": "#BAC8B5", "fill-opacity": basemap ? 0.12 : 0.55 } });
        map.addLayer({ id: "hcmc-line", type: "line", source: "hcmc", paint: { "line-color": "#294C3D", "line-width": 1.6, "line-dasharray": [2, 1.5] } });
        setReady(true);
      });
      mapRef.current = map;
    })();
    return () => { cancelled = true; mapRef.current?.remove(); mapRef.current = null; };
  }, []);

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
    // D119: every place has its own pin. Places on (almost) the same point — usually street-level geocodes of
    // different house numbers — are spread on a small ring around that point instead of hiding behind a count.
    for (const g of groupSharedPins(venues)) {
      const offs = fanOffsets(g.venues.length, 62);
      g.venues.forEach((v, i) => single(v, g.coordinates, offs[i]));
    }
  }, [ready, venues, origin, selected, locale]);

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
        <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-paper/90 px-3 py-1 text-[11px] text-muted shadow-sm">Offline map: HCMC boundary only (street basemap unavailable)</p>
      )}
    </div>
  );
}
