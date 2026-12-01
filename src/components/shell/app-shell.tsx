"use client";
import Link from "next/link";
import { NearMeEntry } from "./entry-points";
import { useEffect, useRef, useState } from "react";
import { recordPath } from "@/lib/nav-history";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu as MenuIcon, Settings } from "lucide-react";
import { getExperience, loc, moduleForPath, navFor, themeVars } from "@/experiences/registry";
import { useT } from "@/lib/i18n/use-t";
import { useShowSamples, useUser } from "@/lib/store/user";
import { cn } from "@/lib/utils";
import { NAV_ICONS } from "./icons";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-[22px] leading-none tracking-tight text-forest", className)}>
      K<span className="text-terracotta">’</span>s Experience
    </span>
  );
}

/** Puts the experience's theme variables on <html> (body background, sheets and dialogs rendered in portals). */
function applyTheme(id: string) {
  const el = document.documentElement;
  for (const [k, v] of Object.entries(themeVars(id))) el.style.setProperty(k, v);
  el.setAttribute("data-experience", id);
}

/** URLs that belong to the Food module (historical, unprefixed). */
const FOOD_PATHS = ["/", "/explore", "/discover", "/what-to-eat", "/catalogue", "/dishes", "/nearby", "/places", "/passport"];
const norm = (p: string) => (p.endsWith("/") ? p : p + "/");
/** A module's map slot is its base path, so it matches exactly; other slots match their subtree. */
const isActive = (path: string, href: string, base: string) =>
  href === "/" ? path === "/" || path.startsWith("/explore") : href === base ? norm(path) === href : norm(path).startsWith(norm(href));

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/";
  const { t, locale } = useT();
  const stored = useUser((s) => s.experience);
  const mod = moduleForPath(path);
  // A module's own URLs decide the module (deep links); Food's URLs mean Food; shared pages (Saved, Settings,
  // account) use the chosen mode.
  const foodPage = FOOD_PATHS.some((p) => (p === "/" ? path === "/" : path === p || path.startsWith(p + "/")));
  const exp = getExperience(mod?.id ?? (foodPage ? "food" : stored));
  const setExperience = useUser((s) => s.setExperience);
  const hydrated = useUser((s) => s.hydrated);
  useEffect(() => { if (hydrated && foodPage && stored !== "food") setExperience("food"); }, [hydrated, foodPage, stored, setExperience]);
  useEffect(() => { recordPath(path); }, [path]);
  const nav = navFor(exp);
  const setLocale = useUser((s) => s.setLocale);
  const showSamples = useShowSamples();
  // Pastel theme of the active experience: shared tokens re-tinted (also on <html> for body + portals).
  const vars = themeVars(exp.id);
  useEffect(() => { applyTheme(exp.id); }, [exp.id]);
  const onMap = path === "/" || path.startsWith("/explore") || (mod ? norm(path) === mod.routes.map : false);
  const onDiscover = norm(path).startsWith(norm(exp.routes.discover));
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLElement>(null);
  useEffect(() => { setMenuOpen(false); }, [path]); // eslint-disable-line react-hooks/set-state-in-effect -- close the menu after navigating
  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuOpen]);
  const fullBleed = path === "/" || path.startsWith("/explore") || path.startsWith("/nearby") || path.startsWith("/watch") ||
    Boolean(mod && (norm(path) === mod.routes.map || norm(path).startsWith(mod.routes.nearby))); // module establishment maps

  return (
    <div className={cn("flex flex-col bg-ivory", fullBleed ? "h-dvh" : "min-h-dvh")} style={vars as React.CSSProperties} data-experience={exp.id}>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 md:h-16 md:px-6">
          <Link href={exp.routes.map} className="flex shrink-0 items-baseline gap-2 whitespace-nowrap" aria-label="K's Experience home">
            <Wordmark />
            <span className="hidden rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-forest whitespace-nowrap sm:inline lg:hidden min-[1680px]:inline">
              {loc(exp.name, locale)}
            </span>
          </Link>
          {/* D144: desktop navigation is one Menu button (current page shown) that opens the full list — kept compact
              until the PO settles the final menu. Phones keep the bottom tab bar. */}
          <nav className="relative ml-2 hidden lg:block xl:ml-4" aria-label="Main" ref={menuRef}
            onKeyDown={(e) => { if (e.key === "Escape") setMenuOpen(false); }}>
            {(() => {
              const cur = nav.find((n) => isActive(path, n.href, exp.basePath));
              const CurIcon = cur ? NAV_ICONS[cur.icon] : null;
              return (
                <button type="button" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-controls="main-menu" data-testid="menu-button"
                  className={cn("inline-flex h-9 items-center gap-2 rounded-full border px-3 text-sm transition-colors", menuOpen ? "border-forest/50 bg-sage-soft text-forest" : "border-line bg-paper text-charcoal hover:border-forest/40")}>
                  <MenuIcon className="size-4" aria-hidden />
                  <span className="font-medium">{locale === "vi" ? "Menu" : "Menu"}</span>
                  {cur && <span className="inline-flex items-center gap-1 border-l border-line pl-2 text-charcoal/70">{CurIcon && <CurIcon className="size-3.5" aria-hidden />}{loc(cur.label, locale)}</span>}
                  <ChevronDown className={cn("size-4 transition-transform", menuOpen && "rotate-180")} aria-hidden />
                </button>
              );
            })()}
            <div id="main-menu" hidden={!menuOpen} className="absolute left-0 top-11 z-50 w-72 rounded-2xl border border-line bg-paper p-1.5 shadow-[0_16px_40px_-16px_rgba(41,45,41,.35)]" data-testid="main-menu">
              {nav.map((n) => {
                const Icon = NAV_ICONS[n.icon];
                const active = isActive(path, n.href, exp.basePath);
                return (
                  <Link
                    key={n.slot}
                    href={n.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn("flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors", active ? "bg-sage-soft font-medium text-forest" : "text-charcoal hover:bg-ivory-deep")}
                    data-testid={`nav-${n.slot}`}
                    aria-label={loc(n.label, locale)}
                    aria-current={active ? "page" : undefined}
                  >
                    {Icon && <Icon className={cn("size-4 shrink-0", active ? "text-forest" : "text-charcoal/60")} aria-hidden />}
                    {loc(n.label, locale)}
                  </Link>
                );
              })}
            </div>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <div className="flex h-8 items-center rounded-full border border-line p-0.5 text-xs font-semibold" role="group" aria-label="Language" data-testid="lang-toggle">
              {(["en", "vi"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  aria-pressed={locale === l}
                  className={cn("h-full rounded-full px-2.5 tracking-wide transition-colors", locale === l ? "bg-forest text-ivory" : "text-charcoal/60 hover:text-charcoal")}
                  data-testid={`lang-${l}`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <Link href="/saved" className={cn("hidden rounded-full p-2 hover:bg-ivory-deep sm:block lg:hidden", isActive(path, "/saved", exp.basePath) && "text-terracotta")} aria-label={t("nav.saved")}>
              <NAV_ICONS.bookmark className="size-5" />
            </Link>
            <Link href="/settings" className={cn("rounded-full p-2 hover:bg-ivory-deep", isActive(path, "/settings", exp.basePath) && "text-terracotta")} aria-label={t("nav.settings")} data-testid="nav-settings">
              <Settings className="size-5" />
            </Link>
          </div>
        </div>
        {showSamples && ( /* development/test builds only — never in production */
          <div className="border-t border-[#e9d9a6] bg-[#fbf3d9] text-[11.5px] leading-snug text-[#5f4a0f]" data-testid="data-banner">
            <p className="mx-auto max-w-7xl px-4 py-1.5 md:px-6">
              <strong className="mr-1 rounded bg-[#f0d878] px-1 py-px text-[10px] uppercase tracking-wider">Sample</strong>
              {t("sample.banner")}
            </p>
          </div>
        )}
      </header>
      {(onMap || onDiscover) && (
        /* Mobile: Discover lives inside Explore — one switch between the map and the discovery feed. */
        <div className="z-30 border-b border-line/70 bg-ivory/95 px-3 py-1.5 lg:hidden" data-testid="explore-switch">
          <div className="mx-auto flex max-w-lg rounded-full border border-line bg-paper p-0.5 text-sm" role="tablist" aria-label={locale === "vi" ? "Khám phá" : "Explore"}>
            {[{ id: "map", href: exp.routes.map, label: loc(exp.navLabels.map, locale), on: onMap }, { id: "discover", href: exp.routes.discover, label: loc(exp.navLabels.discover, locale), on: onDiscover }].map((x) => (
              <Link key={x.id} href={x.href} role="tab" aria-selected={x.on} className={cn("flex-1 rounded-full py-1 text-center font-medium transition-colors", x.on ? "bg-sage-soft text-forest" : "text-charcoal/70")} data-testid={`explore-${x.id}`}>{x.label}</Link>
            ))}
          </div>
        </div>
      )}

      {exp.id === "food" && onDiscover && (
        /* C5 (Sprint 5): the Atlas answers "where does this dish come from?"; today's meal has its own door. */
        <div className="z-30 border-b border-line/70 bg-ivory/95 px-4 py-2 md:px-6" data-testid="entry-near-bar">
          <div className="mx-auto max-w-lg lg:max-w-7xl"><NearMeEntry className="lg:max-w-md" /></div>
        </div>
      )}
      <main className={cn("relative flex-1", fullBleed ? "min-h-0 pb-[calc(57px+env(safe-area-inset-bottom))] lg:pb-0" : "pb-24 lg:pb-12")}>
        {/* D131: on the Food Map, "Find food near me" floats over the map's bottom-left corner (above the zoom hint, results button and tab bar on phones). */}
        {exp.id === "food" && onMap && (
          <div className="pointer-events-none absolute bottom-[calc(57px+env(safe-area-inset-bottom)+7.25rem)] left-3 z-30 lg:bottom-4" data-testid="entry-near-bar">
            <NearMeEntry compact className="pointer-events-auto shadow-[0_8px_24px_-10px_rgba(41,45,41,.55)]" />
          </div>
        )}
        {children}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        aria-label="Main mobile"
      >
        <div className="mx-auto grid max-w-lg" style={{ gridTemplateColumns: `repeat(${nav.filter((n) => n.mobile).length}, minmax(0, 1fr))` }}>
          {nav.filter((n) => n.mobile).map((n) => {
            const Icon = NAV_ICONS[n.icon];
            const active = isActive(path, n.href, exp.basePath) || (n.slot === "map" && onDiscover);
            return (
              <Link key={n.slot} href={n.href} className={cn("flex flex-col items-center gap-0.5 py-2 text-[10.5px]", active ? "font-semibold text-forest" : "text-charcoal/70")} aria-current={active ? "page" : undefined} data-testid={`tab-${n.slot}`}>
                <Icon className="size-5" />
                {loc(n.short, locale)}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
