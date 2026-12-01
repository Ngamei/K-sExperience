"use client";
/**
 * D142 — "On the map": a live Google Map of the place, loaded only when the visitor taps (Google sets its own
 * cookies, so nothing from Google loads before that). Uses Google's key-less embed (`maps?q=…&output=embed`):
 * no API key or billing account. Google's map, logo, place card and terms stay untouched inside the frame, and we
 * store nothing from it. If the embed ever stops working, "Open in Google Maps" (already on the page) still works.
 */
import { MapPin } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/i18n/use-t";

export function googleEmbedUrl(name: string, address: string, locale: "en" | "vi") {
  return `https://www.google.com/maps?q=${encodeURIComponent(`${name}, ${address}`)}&hl=${locale}&z=17&output=embed`;
}

const COPY = {
  title: { en: "On the map", vi: "Trên bản đồ" },
  load: { en: "Load Google Map", vi: "Tải bản đồ Google" },
  note: { en: "Street view, photos and reviews come from Google; it sets its own cookies.", vi: "Hình ảnh đường phố, ảnh và đánh giá là của Google; Google dùng cookie riêng." },
  frame: { en: "Google Map of", vi: "Bản đồ Google của" },
} as const;

export function GoogleMapPanel({ name, address }: { name: string; address: string }) {
  const { locale } = useT();
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="rounded-3xl border border-line/80 bg-paper p-4" data-testid="google-map-panel" data-loaded={loaded ? "1" : "0"}>
      <h3 className="mb-2 flex items-center gap-2 font-display text-lg"><MapPin className="size-4" /> {COPY.title[locale]}</h3>
      <div className="relative h-64 overflow-hidden rounded-2xl bg-[#EEEDE8]">
        {loaded ? (
          <iframe
            src={googleEmbedUrl(name, address, locale)}
            title={`${COPY.frame[locale]} ${name}`}
            className="size-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            data-testid="google-map-frame"
          />
        ) : (
          <>
            {/* Our own simple preview — no request to Google until the tap. */}
            <svg className="absolute inset-0 size-full" viewBox="0 0 280 256" preserveAspectRatio="xMidYMid slice" aria-hidden>
              <path d="M-10 70 L300 30" stroke="#fff" strokeWidth="11" />
              <path d="M-10 180 L300 215" stroke="#fff" strokeWidth="11" />
              <path d="M80 -10 L125 270" stroke="#fff" strokeWidth="8" />
              <path d="M220 -10 L185 270" stroke="#fff" strokeWidth="8" />
              <g transform="translate(140 118)">
                <path d="M0 0 L-9 -13 A13 13 0 1 1 9 -13 Z" fill="#B66B50" />
                <circle cx="0" cy="-22" r="5" fill="#fff" />
              </g>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-end gap-2 bg-ivory/45 p-3 pb-4">
              <button type="button" onClick={() => setLoaded(true)} data-testid="load-google-map"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-forest px-5 text-sm font-semibold text-ivory shadow-md hover:bg-forest-soft">
                <MapPin className="size-4" /> {COPY.load[locale]}
              </button>
              <p className="rounded-full bg-paper/90 px-2.5 py-1 text-center text-[11px] leading-snug text-charcoal/75">{COPY.note[locale]}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
