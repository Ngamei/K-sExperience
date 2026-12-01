"use client";
/** D155 — "Coming soon" badge for parts of Eat today that are not reliable yet (Quick collections, More ways to choose). */
import { useT } from "@/lib/i18n/use-t";

const SOON = { en: "Coming soon", vi: "Sắp có" } as const;

export function ComingSoonBadge({ className = "" }: { className?: string }) {
  const { locale } = useT();
  return <span className={`inline-flex shrink-0 items-center rounded-full bg-[#fff1c2] px-2 py-0.5 font-sans text-[10.5px] font-semibold uppercase tracking-wider text-[#6b5210] ring-1 ring-[#e4c35a] ${className}`} data-testid="coming-soon">{SOON[locale]}</span>;
}
