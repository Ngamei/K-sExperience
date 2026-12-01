"use client";
import { useEffect, useRef, useState } from "react";
import type { Map as MLMap, Marker as MLMarker, StyleSpecification } from "maplibre-gl";
import type { Restaurant } from "@/lib/data/schema";
import type { LngLat } from "@/lib/geo/geo";
import { HCMC_CENTER } from "@/lib/food/hcmc";
import { groupSharedPins } from "@/lib/geo/pin-groups";
import { useT } from "@/lib/i18n/use-t";

/**
 * HCMC establishment map. Uses an optional street basemap (NEXT_PUBLIC_BASEMAP_STYLE_URL,
 * default OpenFreeMap Positron — free, no key). If it can't be reached (offline preview),
 * falls back to a local style showing the HCMC administrative boundary only.
 */
// D112 (preview): with NEXT_PUBLIC_VIETMAP_TILE_KEY (VietMap's browser "public tile" key, visible by design) the map
// uses VietMap's street style; their map requests get the key and the map credits VietMap. Unset = unchanged.
const VIETMAP_KEY = process.env.NEXT_PUBLIC_VIETMAP_TILE_KEY ?? "";
const BASEMAP = VIETMAP_KEY
  ? `https://maps.vietmap.vn/maps/styles/tm/style.json?apikey=${encodeURIComponent(VIETMAP_KEY)}`
  : process.env.NEXT_PUBLIC_BASEMAP_STYLE_URL ?? "https://tiles.openfreemap.org/styles/positron";
/**
 * A style fetched as JSON and passed as an object loses its own address, so relative URLs inside it (VietMap's
 * sources, sprite, glyphs) would resolve against our site. Make them absolute against the style's URL.
 * Keeps template braces ({z}, {fontstack}) intact.
 */
export function absolutizeStyle<T extends Record<string, unknown>>(style: T, styleUrl: string): T {
  const base = new URL(styleUrl);
  const dir = base.href.slice(0, base.href.lastIndexOf("/") + 1).replace(/\?.*$/, "");
  const abs = (u: unknown) => {
    if (typeof u !== "string" || /^[a-z][a-z0-9+.-]*:/i.test(u)) return u; // absolute (https:, data:, mapbox: …)
    if (u.startsWith("//")) return `${base.protocol}${u}`;
    if (u.startsWith("/")) return `${base.origin}${u}`;
    return `${dir}${u}`;
  };
  const out = { ...style } as Record<string, unknown>;
  if (typeof out.glyphs === "string") out.glyphs = abs(out.glyphs);
  if (typeof out.sprite === "string") out.sprite = abs(out.sprite);
  else if (Array.isArray(out.sprite)) out.sprite = out.sprite.map((sp: { url?: string }) => ({ ...sp, url: abs(sp.url) }));
  if (out.sources && typeof out.sources === "object") {
    out.sources = Object.fromEntries(Object.entries(out.sources as Record<string, Record<string, unknown>>).map(([k, src]) => [k, {
      ...src,
      ...(typeof src.url === "string" ? { url: abs(src.url) } : {}),
      ...(Array.isArray(src.tiles) ? { tiles: src.tiles.map(abs) } : {}),
    }]));
  }
  return out as T;
}

/** Adds the VietMap key to VietMap map requests that lack it (style sources, sprites, glyphs, tiles). */
export function withVietmapKey(url: string, key = VIETMAP_KEY): { url: string } {
  if (!key || !/^https:\/\/maps\.vietmap\.vn\//.test(url) || /[?&]apikey=/.test(url)) return { url };
  return { url: `${url}${url.includes("?") ? "&" : "?"}apikey=${encodeURIComponent(key)}` };
}

async function loadStyle(): Promise<{ style: StyleSpecification | string; basemap: boolean }> {
  const local: StyleSpecification = { version: 8, sources: {}, layers: [{ id: "bg", type: "background", paint: { "background-color": "#EEF1EA" } }] };
  if (!BASEMAP || BASEMAP === "none") return { style: local, basemap: false };
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3500);
    const r = await fetch(BASEMAP, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!r.ok) throw new Error();
    return { style: absolutizeStyle((await r.json()) as StyleSpecification & Record<string, unknown>, BASEMAP), basemap: true };
  } catch {
    return { style: local, basemap: false };
  }
}

/** Shared HCMC establishment map (Food Nearby and every other module's map slot). */
export interface MarkerVisual { svg: string; accent: string }

export function HcmcMap({ venues, origin, selected, onSelect, marker }: {
  venues: Pick<Restaurant, "id" | "name" | "isSample" | "coordinates">[]; origin: LngLat; selected: string | null; onSelect: (id: string) => void;
  /** Experience-specific marker art per venue (shared engine modules); Food keeps its dot markers. */
  marker?: (id: string) => MarkerVisual;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const mlRef = useRef<typeof import("maplibre-gl") | null>(null);
  const markers = useRef<MLMarker[]>([]);
  const [ready, setReady] = useState(false);
  const [basemap, setBasemap] = useState(false);
  // C6 (KEX-06): venues sharing a pin → one marker with a count; tapping it opens this picker.
  const [picker, setPicker] = useState<{ id: string; name: string }[] | null>(null);
  const { locale } = useT();
  const onSelectRef = useRef(onSelect);
  const markerRef = useRef(marker);
  useEffect(() => { onSelectRef.current = onSelect; markerRef.current = marker; });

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
      const map = new ml.Map({
        container: ref.current, style, center: basemap ? HCMC_CENTER : [106.75, 10.75], zoom: basemap ? 11.5 : 8.3, minZoom: 8, maxZoom: 17,
        attributionControl: { compact: true, ...(VIETMAP_KEY && basemap ? { customAttribution: "© VietMap" } : {}) },
        ...(VIETMAP_KEY ? { transformRequest: (url: string) => withVietmapKey(url) } : {}),
      });
      map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      map.on("load", () => {
        map.addSource("hcmc", { type: "geojson", data: boundary });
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
    for (const g of groupSharedPins(venues)) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "dish-marker flex flex-col items-center";
      if (g.venues.length > 1) {
        const sel = g.venues.some((v) => v.id === selected);
        el.dataset.testid = "venue-marker-group";
        el.dataset.count = String(g.venues.length);
        el.innerHTML = `<span class="relative flex size-9 items-center justify-center rounded-full border-2 ${sel ? "border-[#B66B50] bg-[#B66B50] text-white" : "border-[#294C3D] bg-[#FFFDF8] text-[#294C3D]"} text-[12px] font-bold shadow">${g.venues.length}</span>`;
        el.title = g.venues.map((v) => v.name).join(" · ");
        el.setAttribute("aria-label", `${g.venues.length} ${locale === "vi" ? "địa điểm cùng vị trí" : "places at this pin"}: ${el.title}`);
        el.onclick = () => setPicker(g.venues.map((v) => ({ id: v.id, name: v.name })));
      } else {
        const v = g.venues[0];
        el.dataset.testid = "venue-marker";
        const sel = v.id === selected;
        const vis = markerRef.current?.(v.id);
        el.innerHTML = vis
          ? `<span class="flex size-10 items-center justify-center rounded-full border-2 bg-[#FFFDF8] shadow" style="border-color:${sel ? "#B66B50" : vis.accent}" data-testid="venue-marker-art">${vis.svg}</span>`
          : `<span class="flex size-8 items-center justify-center rounded-full border-2 ${sel ? "border-[#B66B50] bg-[#B66B50] text-white" : "border-[#294C3D] bg-[#FFFDF8] text-[#294C3D]"} text-[11px] font-bold shadow">${v.isSample ? "S" : "●"}</span>`;
        el.title = v.name;
        el.onclick = () => onSelectRef.current(v.id);
      }
      markers.current.push(new ml.Marker({ element: el }).setLngLat(g.coordinates).addTo(map));
    }
  }, [ready, venues, origin, selected, locale]);

  return (
    <div className="relative h-full w-full" data-testid="hcmc-map" data-basemap={basemap ? "1" : "0"}>
      <div ref={ref} className="h-full w-full" />
      {picker && (
        <div className="absolute inset-x-3 bottom-3 z-10 max-h-[60%] overflow-y-auto rounded-2xl border border-line bg-paper p-3 shadow-lg sm:left-3 sm:right-auto sm:w-80"
          role="dialog" aria-label={locale === "vi" ? "Chọn địa điểm" : "Choose a place"} data-testid="pin-picker"
          onKeyDown={(e) => { if (e.key === "Escape") setPicker(null); }}>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-forest">{locale === "vi" ? `${picker.length} địa điểm ở cùng vị trí trên bản đồ` : `${picker.length} places share this map pin`}</p>
            <button type="button" className="rounded-full px-2 text-sm text-muted hover:text-forest" onClick={() => setPicker(null)} aria-label={locale === "vi" ? "Đóng" : "Close"} data-testid="pin-picker-close">✕</button>
          </div>
          <ul className="grid gap-1">
            {picker.map((v, i) => (
              <li key={v.id}>
                <button type="button" autoFocus={i === 0} className="w-full rounded-xl border border-line/70 px-3 py-2 text-left text-sm hover:border-forest/50"
                  onClick={() => { setPicker(null); onSelectRef.current(v.id); }} data-testid="pin-picker-option" data-id={v.id}>{v.name}</button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {ready && !basemap && (
        <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-paper/90 px-3 py-1 text-[11px] text-muted shadow-sm">Offline map: HCMC boundary only (street basemap unavailable)</p>
      )}
    </div>
  );
}
