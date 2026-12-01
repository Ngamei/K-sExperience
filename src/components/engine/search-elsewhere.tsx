"use client";
/**
 * D124 — "Find it elsewhere": search the item on Google Maps, TikTok, Instagram and X (all in HCMC), as its own
 * panel right under the page's first row. Plain search links only: nothing is fetched, stored or shown from those
 * services. Each link carries that service's own logo, unmodified, from Simple Icons (PO approved 2026-12-01), only to
 * name where the link goes — no endorsement implied; results are theirs, not checked by K's Experience.
 */
import { ArrowUpRight } from "lucide-react";
import { siGooglemaps, siInstagram, siTiktok, siX } from "simple-icons";
import { useT } from "@/lib/i18n/use-t";

/** "Bánh chuối nướng" → "banhchuoinuong" (Instagram hashtags have no spaces or diacritics). */
export function hashtagOf(name: string): string {
  return name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function searchLinks(query: string) {
  const local = `${query} Sài Gòn`;
  const tag = hashtagOf(query);
  return {
    maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${query}, Hồ Chí Minh`)}`,
    tiktok: `https://www.tiktok.com/search?q=${encodeURIComponent(local)}`,
    instagram: `https://www.instagram.com/explore/tags/${tag}/`,
    x: `https://x.com/search?q=${encodeURIComponent(local)}&f=live`,
    tag,
  };
}

type Brand = { path: string; title: string };
/** The service's logo in its own colours: white glyph on the brand colour (Instagram: its gradient). */
function BrandIcon({ icon, bg }: { icon: Brand; bg: string }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full" style={{ background: bg }} data-testid="brand-icon" title={icon.title}>
      <svg viewBox="0 0 24 24" className="size-5" fill="#fff" aria-hidden="true"><path d={icon.path} /></svg>
    </span>
  );
}
const IG_GRADIENT = "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)";

export function SearchElsewhere({ query, children, testid = "search-elsewhere" }: { query: string; children?: React.ReactNode; testid?: string }) {
  const { t } = useT();
  const l = searchLinks(query);
  const items = [
    { id: "google-maps-search", href: l.maps, icon: siGooglemaps, bg: `#${siGooglemaps.hex}`, title: t("dish.searchMaps"), sub: t("dish.searchMapsSub", { name: query }) },
    { id: "search-tiktok", href: l.tiktok, icon: siTiktok, bg: `#${siTiktok.hex}`, title: t("search.tiktok"), sub: `${query} Sài Gòn` },
    { id: "search-instagram", href: l.instagram, icon: siInstagram, bg: IG_GRADIENT, title: t("search.instagram"), sub: `#${l.tag}` },
    { id: "search-x", href: l.x, icon: siX, bg: `#${siX.hex}`, title: t("search.x"), sub: `${query} Sài Gòn` },
  ];
  return (
    <section className="rounded-3xl border border-line/80 bg-paper p-5 md:p-6" data-testid={testid}>
      <h2 className="font-display text-xl text-forest">{t("search.title")}</h2>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ id, href, icon, bg, title, sub }) => (
          <a key={id} href={href} target="_blank" rel="noreferrer" data-testid={id}
            className="group flex items-center gap-3 rounded-2xl border border-line/80 bg-ivory/60 p-3 transition-colors hover:border-forest/40 hover:bg-sage-soft/40">
            <BrandIcon icon={icon} bg={bg} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-charcoal group-hover:text-forest">{title}</span>
              <span className="block truncate text-xs text-muted">{sub}</span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest" />
          </a>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-muted/80">{t("search.note")}</p>
      {children}
    </section>
  );
}
