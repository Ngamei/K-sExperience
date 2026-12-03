"use client";
/**
 * D195 (from D184 Pilates): the business's own photos for every business type, in the public `partner-media` bucket
 * under the branch's own folder. The hero is clickable ("Change photo"); the gallery adds, removes, reorders and sets
 * the cover (the first photo). JPG / PNG / WebP up to 5 MB, up to 6 — the bucket and the database enforce the same.
 * Photos are part of the draft: customers only see them after Publish.
 */
import { useRef, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, ImagePlus, Star, X } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { uploadPartnerPhoto } from "@/lib/partner/api";
import { makeCover, MAX_PARTNER_PHOTOS, movePhoto, withAddedPhoto, withNewCover } from "@/lib/partner/photos";
import { cn } from "@/lib/utils";
import { errorText, usePartnerStrings } from "./partner-common";
import { PartnerPhoto } from "./partner-photo";

const small = "text-[11px] uppercase tracking-[0.08em] text-muted";
const ACCEPT = "image/jpeg,image/png,image/webp";

/** Uploads one file into the branch's folder; returns its path, or null with a readable error. */
export function usePhotoUpload(id: string) {
  const ps = usePartnerStrings();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const upload = async (file: File | undefined): Promise<string | null> => {
    if (!file) return null;
    setBusy(true); setErr("");
    try { return await uploadPartnerPhoto(getSupabase()!, id, file); } catch (e) { setErr(errorText(ps, e)); return null; } finally { setBusy(false); }
  };
  return { busy, err, upload };
}

export interface GalleryLabels { title: string; hint: string; add: string; remove: string; uploading: string }

/**
 * Up to 6 photos; the first is the cover. `prefix` keeps the existing Pilates test ids ("pilates-photo…") and gives
 * every other type "partner-photo…".
 */
export function PhotoGallery({ id, photos, onChange, labels, prefix = "partner" }: {
  id: string; photos: string[]; onChange: (p: string[]) => void; labels: GalleryLabels; prefix?: string;
}) {
  const g = usePartnerStrings().photos;
  const input = useRef<HTMLInputElement>(null);
  const { busy, err, upload } = usePhotoUpload(id);
  return (
    <div data-testid={`${prefix}-photos`}>
      <p className={small}>{labels.title} · {photos.length} / {MAX_PARTNER_PHOTOS}</p>
      <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {photos.map((p, i) => (
          <div key={p} className="relative" data-testid={`${prefix}-photo`} data-path={p} data-cover={i === 0 ? "true" : undefined}>
            <PartnerPhoto path={p} alt={`${labels.title} ${i + 1}`} className="h-24 w-full" fallbackLabel={`${labels.title} ${i + 1}`} testid={`${prefix}-photo-img`} />
            {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-forest px-2 py-0.5 text-[10.5px] font-medium text-paper" data-testid={`${prefix}-photo-cover`}>{g.cover}</span>}
            <button type="button" className="absolute right-1.5 top-1.5 inline-flex size-7 items-center justify-center rounded-full bg-paper/95 shadow" aria-label={`${labels.remove} ${i + 1}`} onClick={() => onChange(photos.filter((x) => x !== p))} data-testid={`${prefix}-photo-remove`}><X className="size-4" /></button>
            {photos.length > 1 && (
              <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
                <span className="flex gap-1">
                  <button type="button" className="inline-flex size-7 items-center justify-center rounded-full bg-paper/95 shadow disabled:opacity-40" aria-label={`${g.moveLeft} ${i + 1}`} disabled={i === 0} onClick={() => onChange(movePhoto(photos, i, -1))} data-testid={`${prefix}-photo-left`}><ChevronLeft className="size-4" /></button>
                  <button type="button" className="inline-flex size-7 items-center justify-center rounded-full bg-paper/95 shadow disabled:opacity-40" aria-label={`${g.moveRight} ${i + 1}`} disabled={i === photos.length - 1} onClick={() => onChange(movePhoto(photos, i, 1))} data-testid={`${prefix}-photo-right`}><ChevronRight className="size-4" /></button>
                </span>
                {i > 0 && <button type="button" className="inline-flex size-7 items-center justify-center rounded-full bg-paper/95 text-forest shadow" aria-label={`${g.makeCover}: ${i + 1}`} title={g.makeCover} onClick={() => onChange(makeCover(photos, i))} data-testid={`${prefix}-photo-make-cover`}><Star className="size-4" /></button>}
              </div>
            )}
          </div>
        ))}
        {photos.length < MAX_PARTNER_PHOTOS && (
          <button type="button" className="flex h-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-forest/30 text-sm text-forest disabled:opacity-60" onClick={() => input.current?.click()} disabled={busy} data-testid={`${prefix}-photo-add`}>
            <ImagePlus className="size-5" aria-hidden />{busy ? labels.uploading : labels.add}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-hidden data-testid={`${prefix}-photo-input`}
        onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; const p = await upload(f); if (p) onChange(withAddedPhoto(photos, p)); }} />
      <p className="mt-1 text-xs text-muted">{labels.hint}</p>
      {err && <p className="mt-1 text-xs text-[#8a3f26]" role="alert" data-testid={`${prefix}-photo-error`}>{err}</p>}
    </div>
  );
}

/**
 * The editor's banner: the cover photo, or K's default gradient. Tapping it picks a new cover ("Change photo"); the
 * previous cover stays in the gallery (replaced only when the gallery is full).
 */
export function HeroPhotoEditor({ id, photos, onChange, name }: { id: string; photos: string[]; onChange: (p: string[]) => void; name: string }) {
  const g = usePartnerStrings().photos;
  const input = useRef<HTMLInputElement>(null);
  const { busy, err, upload } = usePhotoUpload(id);
  const cover = photos[0];
  const label = busy ? g.uploading : cover ? g.changeCover : g.addCover;
  return (
    <div>
      <button type="button" className="group relative block w-full rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50 disabled:opacity-70"
        onClick={() => input.current?.click()} disabled={busy} aria-label={`${label} · ${name}`} data-testid="partner-hero-change" data-has-photo={cover ? "true" : "false"}>
        {cover ? <PartnerPhoto path={cover} alt={name} className="h-28 w-full md:h-36" fallbackLabel={g.cover} testid="partner-banner" />
          : <div className="h-28 rounded-2xl bg-gradient-to-br from-[#6d5236] via-[#c99a5b] to-forest-soft md:h-36" data-testid="partner-banner-default" />}
        <span className={cn("absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-full bg-paper/95 px-3 py-1.5 text-xs font-medium text-forest shadow-sm group-hover:bg-paper")}>
          <Camera className="size-3.5" aria-hidden /> {label}
        </span>
      </button>
      <input ref={input} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-hidden data-testid="partner-hero-input"
        onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; const p = await upload(f); if (p) onChange(withNewCover(photos, p)); }} />
      {!cover && <p className="mt-1 text-xs text-muted" data-testid="partner-hero-no-photo">{g.noPhoto}</p>}
      {err && <p className="mt-1 text-xs text-[#8a3f26]" role="alert" data-testid="partner-hero-error">{err}</p>}
    </div>
  );
}
