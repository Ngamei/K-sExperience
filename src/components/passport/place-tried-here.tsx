"use client";
/**
 * D150 — restaurant page: "I tried here". A restaurant is stamped together with at least one dish you had there,
 * so one tap fills both the region page (dish stamps) and the visa page (restaurant stamp) of the Food Passport.
 * Removing the restaurant stamp is deliberate: press and hold (or Delete/Backspace); dish stamps stay.
 */
import { Check, Stamp } from "lucide-react";
import { useRef, useState } from "react";
import type { Dish } from "@/lib/data/schema";
import { useUser } from "@/lib/store/user";
import { useT } from "@/lib/i18n/use-t";
import { placeInk } from "@/lib/food/stamp";
import { cn } from "@/lib/utils";
import { PlaceStamp } from "./stamps";

const COPY = {
  triedHere: { en: "I tried here", vi: "Đã ăn ở đây" },
  triedOn: { en: "Tried here · {d}", vi: "Đã ăn ở đây · {d}" },
  which: { en: "Which dish did you have?", vi: "Bạn đã ăn món nào?" },
  pickOne: { en: "Pick at least one — it is stamped too.", vi: "Chọn ít nhất một món — món đó cũng được đóng dấu." },
  noMenu: { en: "We don't list this place's dishes yet.", vi: "Chúng tôi chưa có danh sách món của quán này." },
  stamp: { en: "Stamp", vi: "Đóng dấu" },
  cancel: { en: "Cancel", vi: "Huỷ" },
  hold: { en: "Press and hold to remove the restaurant stamp", vi: "Nhấn giữ để gỡ con dấu của quán" },
} as const;

export function PlaceTriedHere({ id, name, area, dishes }: { id: string; name: string; area?: string; dishes: Dish[] }) {
  const { locale } = useT();
  const visited = useUser((s) => s.visited[id]);
  const tried = useUser((s) => s.tried);
  const toggleVisited = useUser((s) => s.toggleVisited);
  const toggleTried = useUser((s) => s.toggleTried);
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [justStamped, setJustStamped] = useState(false);
  const [hint, setHint] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const removed = useRef(false);
  const ink = placeInk(id);
  const date = visited ? new Date(visited + "T00:00:00").toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { day: "numeric", month: "short" }) : "";

  const stop = () => { if (timer.current) clearTimeout(timer.current); timer.current = null; };
  const remove = () => { stop(); removed.current = true; setHint(false); setJustStamped(false); if (useUser.getState().visited[id]) toggleVisited(id); };
  const confirm = () => {
    const now = useUser.getState();
    for (const d of picked) if (!now.tried[d]) toggleTried(d);
    if (!now.visited[id]) toggleVisited(id);
    if (typeof navigator !== "undefined") navigator.vibrate?.(30);
    setOpen(false); setPicked([]); setJustStamped(true);
  };
  const canStamp = picked.length > 0 || dishes.length === 0;

  return (
    <div className="space-y-3" data-testid="place-tried-here">
      <span className="relative inline-flex">
        <button
          type="button"
          aria-pressed={Boolean(visited)}
          aria-expanded={visited ? undefined : open}
          data-testid="visited-venue"
          title={visited ? COPY.hold[locale] : undefined}
          className="inline-flex h-11 select-none items-center gap-2 rounded-full border-2 px-[18px] text-[15px] font-semibold transition-transform active:scale-[.97] [&_svg]:size-[18px]"
          style={{ borderColor: ink, background: visited ? ink : "var(--paper)", color: visited ? "#fff" : ink }}
          onClick={() => {
            if (removed.current) { removed.current = false; return; }
            if (visited) { setHint(true); setTimeout(() => setHint(false), 2600); return; }
            setOpen((o) => !o);
          }}
          onPointerDown={() => { if (visited) timer.current = setTimeout(remove, 700); }}
          onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
          onContextMenu={(e) => { if (visited) e.preventDefault(); }}
          onKeyDown={(e) => { if (visited && (e.key === "Delete" || e.key === "Backspace")) { e.preventDefault(); remove(); } }}
        >
          <Stamp aria-hidden /> {visited ? COPY.triedOn[locale].replace("{d}", date) : COPY.triedHere[locale]}
        </button>
        {hint && visited && <span role="status" className="absolute left-0 top-full z-10 mt-1.5 w-max max-w-[16rem] rounded-xl bg-charcoal px-3 py-1.5 text-xs text-paper shadow-lg" data-testid="stamp-hint">{COPY.hold[locale]}</span>}
      </span>

      {!visited && open && (
        <div className="space-y-2.5 rounded-2xl border border-line bg-ivory p-3" data-testid="place-dish-picker">
          <p className="text-sm font-semibold">{COPY.which[locale]}</p>
          {dishes.length ? (
            <>
              <div className="flex flex-wrap gap-2">
                {dishes.map((d) => {
                  const on = picked.includes(d.id);
                  return (
                    <button key={d.id} type="button" aria-pressed={on} onClick={() => setPicked((p) => (on ? p.filter((x) => x !== d.id) : [...p, d.id]))}
                      className={cn("inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium", on ? "border-forest bg-forest text-paper" : "border-line bg-paper text-charcoal hover:border-forest/50")}
                      data-testid="place-pick-dish" data-dish-id={d.id}>
                      {on && <Check className="size-4" aria-hidden />}{d.nameVi}{tried[d.id] && !on ? <span className="text-xs text-muted">· ✓</span> : null}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-muted">{COPY.pickOne[locale]}</p>
            </>
          ) : <p className="text-xs text-muted">{COPY.noMenu[locale]}</p>}
          <div className="flex items-center gap-2">
            <button type="button" disabled={!canStamp} onClick={confirm} className="inline-flex h-10 items-center gap-2 rounded-full bg-forest px-4 text-sm font-semibold text-paper disabled:opacity-40" data-testid="place-stamp-confirm"><Stamp className="size-4" aria-hidden /> {COPY.stamp[locale]}</button>
            <button type="button" onClick={() => { setOpen(false); setPicked([]); }} className="h-10 px-3 text-sm font-medium text-muted hover:text-charcoal">{COPY.cancel[locale]}</button>
          </div>
        </div>
      )}

      {visited && <div className="pl-1"><PlaceStamp id={id} name={name} area={area} date={visited} className={justStamped ? "animate-stamp-in" : undefined} /></div>}
    </div>
  );
}
