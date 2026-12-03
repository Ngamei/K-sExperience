"use client";
/**
 * D150 — "I tried" (Đã thử) with a stamp icon. One tap stamps the dish (with a little stamp-down animation and a
 * buzz on phones). Removing is deliberate: press and hold the stamped button (or Delete/Backspace on a keyboard);
 * a plain tap only explains that.
 */
import { Stamp } from "lucide-react";
import { useRef, useState } from "react";
import { useUser } from "@/lib/store/user";
import { useT } from "@/lib/i18n/use-t";
import { inkFor } from "@/lib/food/stamp";
import { cn } from "@/lib/utils";

const HOLD_MS = 700;

export function TriedStampButton({ dishId, regionId, onStamped, testid = "tried-dish", compact = false, className }: {
  dishId: string; regionId?: string; onStamped?: () => void; testid?: string; compact?: boolean; className?: string;
}) {
  const { t, locale } = useT();
  const tried = useUser((s) => s.tried[dishId]);
  const toggleTried = useUser((s) => s.toggleTried);
  const [hint, setHint] = useState(false);
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const removed = useRef(false);
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  const ink = inkFor(regionId);

  const stop = () => { if (timer.current) clearTimeout(timer.current); timer.current = null; start.current = null; setHolding(false); };
  const remove = () => { stop(); removed.current = true; setHint(false); if (useUser.getState().tried[dishId]) toggleTried(dishId); };
  const date = tried ? new Date(tried + "T00:00:00").toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { day: "numeric", month: "short" }) : "";

  return (
    <span className={cn("relative inline-flex", className)}>
      <button
        type="button"
        aria-pressed={Boolean(tried)}
        data-testid={testid}
        title={tried ? t("stamp.holdToRemove") : undefined}
        className={cn(
          "inline-flex select-none items-center justify-center gap-2 rounded-full border-2 font-semibold transition-[transform,background-color] active:scale-[.97] [&_svg]:size-[18px]",
          compact ? "h-9 px-3 text-sm" : "h-11 px-[18px] text-[15px]",
          tried ? "text-white" : "bg-paper",
          holding && "scale-95",
        )}
        style={{ borderColor: ink, background: tried ? ink : undefined, color: tried ? "#fff" : ink }}
        onClick={() => {
          if (removed.current) { removed.current = false; return; }
          if (tried) { setHint(true); setTimeout(() => setHint(false), 2600); return; }
          toggleTried(dishId);
          if (typeof navigator !== "undefined") navigator.vibrate?.(30);
          onStamped?.();
        }}
        onPointerDown={(e) => {
          if (!tried) return;
          // A hold ends only on release or a real move of the pointer (> 12 px). A layout shift under a still
          // finger/mouse (e.g. the dish photo loading) can fire pointerleave without any movement, so leave events
          // never cancel it; the pointer is also captured so the release always reaches this button.
          e.currentTarget.setPointerCapture?.(e.pointerId);
          start.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
          setHolding(true);
          timer.current = setTimeout(remove, HOLD_MS);
        }}
        onPointerMove={(e) => { const s0 = start.current; if (s0 && Math.hypot(e.clientX - s0.x, e.clientY - s0.y) > 12) stop(); }}
        // A release after a full hold removes the stamp even if the timer has not run yet: when the page is busy
        // (e.g. a photo decoding), the browser handles the release before the overdue timer (QA 2026-12-03).
        onPointerUp={(e) => { const s0 = start.current; if (s0 && e.timeStamp - s0.t >= HOLD_MS) remove(); else stop(); }}
        onPointerCancel={stop}
        onContextMenu={(e) => { if (tried) e.preventDefault(); }}
        onKeyDown={(e) => { if (tried && (e.key === "Delete" || e.key === "Backspace")) { e.preventDefault(); remove(); } }}
      >
        <Stamp aria-hidden /> {tried ? (compact ? t("dish.tried") : `${t("dish.tried")} · ${date}`) : t("dish.iTried")}
      </button>
      {hint && tried && (
        <span role="status" className="absolute left-0 top-full z-10 mt-1.5 w-max max-w-[16rem] rounded-xl bg-charcoal px-3 py-1.5 text-xs text-paper shadow-lg" data-testid="stamp-hint">
          {t("stamp.holdToRemove")}
        </span>
      )}
    </span>
  );
}
