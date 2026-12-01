"use client";
/** Shared detail-page building blocks (Food dish pages and every module's item pages). */
import type { AvailabilityStatus } from "@/lib/data/schema";
import { StatusDot } from "@/components/food/badges";

export function DetailBlock({ title, children, testid }: { title: string; children: React.ReactNode; testid?: string }) {
  return (
    <section className="rounded-3xl border border-line/80 bg-paper p-5 md:p-6" data-testid={testid}>
      <h2 className="mb-3 font-display text-xl text-forest">{title}</h2>
      {children}
    </section>
  );
}

/**
 * "Where to … in Ho Chi Minh City": establishment cards (OfferingRow) or an honest "none found",
 * plus a clearly labelled live Google Maps search. Extra actions/sections go in `children`.
 */
export function OfferingsSection({ title, rows, status, noneFoundBody, note, credits, children, testid = "hcmc-block" }: {
  title: string; rows: React.ReactNode[]; status: AvailabilityStatus; noneFoundBody: string; note?: string;
  /** Photo credits for the rows, shown once under the list (D123). */
  credits?: React.ReactNode;
  /** D124: the Google Maps / TikTok / Instagram / X search moved to its own panel (SearchElsewhere). */
  children?: React.ReactNode; testid?: string;
}) {
  return (
    <DetailBlock title={title} testid={testid}>
      {rows.length > 0 ? (
        <div className="grid gap-2">
          {rows}
          {note && <p className="text-[11.5px] text-muted">{note}</p>}
          {credits}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line bg-ivory/60 p-4" data-testid="none-found">
          <StatusDot status={status} />
          <p className="mt-2 max-w-2xl text-sm text-charcoal/80">{noneFoundBody}</p>
        </div>
      )}
      {children}
    </DetailBlock>
  );
}
