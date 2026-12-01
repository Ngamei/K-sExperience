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
import { cn } from "@/lib/utils";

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
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full" style={{ background: bg }} data-testid="brand-icon" title={icon.title}>
      <svg viewBox="0 0 24 24" className="size-4" fill="#fff" aria-hidden="true"><path d={icon.path} /></svg>
    </span>
  );
}
const IG_GRADIENT = "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)";

export function SearchElsewhere({ query, children, testid = "search-elsewhere", bare, className }: {
  query: string; children?: React.ReactNode; testid?: string;
  /** Inside another card (dish title card): no own border/background, smaller heading. */
  bare?: boolean; className?: string;
}) {
  const { t } = useT();
  const l = searchLinks(query);
  const items = [
    { id: "google-maps-search", href: l.maps, icon: siGooglemaps, bg: `#${siGooglemaps.hex}`, name: "Google Maps", label: t("dish.searchMaps") },
    { id: "search-tiktok", href: l.tiktok, icon: siTiktok, bg: `#${siTiktok.hex}`, name: "TikTok", label: t("search.tiktok") },
    { id: "search-instagram", href: l.instagram, icon: siInstagram, bg: IG_GRADIENT, name: "Instagram", label: t("search.instagram") },
    { id: "search-x", href: l.x, icon: siX, bg: `#${siX.hex}`, name: "X", label: t("search.x") },
  ];
  return (
    <section className={cn(bare ? "" : "rounded-3xl border border-line/80 bg-paper p-4 md:p-6", className)} data-testid={testid}>
      <h2 className={bare ? "text-[11px] font-semibold uppercase tracking-[0.14em] text-muted" : "font-display text-xl text-forest"}>{t("search.title")}</h2>
      <div className={cn("grid grid-cols-2 gap-1.5 sm:gap-2", bare ? "mt-2" : "mt-3 lg:grid-cols-4")}>
        {/* D137: just the app name and an arrow (the full "Search on …" stays as the accessible name). */}
        {items.map(({ id, href, icon, bg, name, label }) => (
          <a key={id} href={href} target="_blank" rel="noreferrer" data-testid={id} aria-label={label} title={`${label} — ${query}`}
            className="group flex items-center gap-1.5 rounded-2xl border border-line/80 bg-ivory/60 px-2 py-2 transition-colors sm:gap-2.5 sm:px-3 sm:py-2.5 hover:border-forest/40 hover:bg-sage-soft/40">
            <BrandIcon icon={icon} bg={bg} />
            <span className="min-w-0 flex-1 whitespace-nowrap text-[13px] font-medium text-charcoal group-hover:text-forest sm:text-sm">{name}</span>
            <ArrowUpRight className="size-3.5 shrink-0 text-muted sm:size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest" />
          </a>
        ))}
      </div>
      {children}
    </section>
  );
}
