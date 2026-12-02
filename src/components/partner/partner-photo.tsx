"use client";
/** D183: a partner-uploaded photo (public `partner-media` bucket), or K's labelled default illustration when absent. */
import { useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { partnerPhotoUrl } from "@/lib/partner/api";
import { cn } from "@/lib/utils";

export function PartnerPhoto({ path, alt, className, fallbackLabel, testid = "partner-photo" }: {
  path?: string; alt: string; className?: string; fallbackLabel: string; testid?: string;
}) {
  const [failed, setFailed] = useState(false);
  const url = path && !failed ? partnerPhotoUrl(getSupabase(), path) : "";
  if (!url) {
    return (
      <div className={cn("flex items-end rounded-2xl border border-dashed border-forest/30 bg-ivory p-2.5 text-[11px] text-muted", className)} role="img" aria-label={fallbackLabel} data-testid={`${testid}-default`}>
        <span>{fallbackLabel}</span>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- the business's own upload (public bucket), not a Next asset
  return <img src={url} alt={alt} className={cn("rounded-2xl bg-ivory-deep object-cover", className)} loading="lazy" onError={() => setFailed(true)} data-testid={testid} />;
}
