"use client";
/**
 * D124 — "Find it elsewhere": search the item on Google Maps, TikTok, Instagram and X (all in HCMC), as its own
 * panel right under the page's first row. Plain search links only: nothing is fetched, stored or shown from those
 * services, and we use generic icons (no copied brand logos). Results are theirs, not checked by K's Experience.
 */
import { ArrowUpRight, AtSign, Camera, MapPin, Video } from "lucide-react";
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

export function SearchElsewhere({ query, children, testid = "search-elsewhere" }: { query: string; children?: React.ReactNode; testid?: string }) {
  const { t } = useT();
  const l = searchLinks(query);
  const items = [
    { id: "google-maps-search", href: l.maps, icon: MapPin, title: t("dish.searchMaps"), sub: t("dish.searchMapsSub", { name: query }), primary: true },
    { id: "search-tiktok", href: l.tiktok, icon: Video, title: t("search.tiktok"), sub: `${query} Sài Gòn` },
    { id: "search-instagram", href: l.instagram, icon: Camera, title: t("search.instagram"), sub: `#${l.tag}` },
    { id: "search-x", href: l.x, icon: AtSign, title: t("search.x"), sub: `${query} Sài Gòn` },
  ];
  return (
    <section className="rounded-3xl border border-line/80 bg-paper p-5 md:p-6" data-testid={testid}>
      <h2 className="font-display text-xl text-forest">{t("search.title")}</h2>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ id, href, icon: Icon, title, sub, primary }) => (
          <a key={id} href={href} target="_blank" rel="noreferrer" data-testid={id}
            className="group flex items-center gap-3 rounded-2xl border border-line/80 bg-ivory/60 p-3 transition-colors hover:border-forest/40 hover:bg-sage-soft/40">
            <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${primary ? "bg-forest text-ivory" : "bg-sage-soft text-forest"}`}><Icon className="size-5" /></span>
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
