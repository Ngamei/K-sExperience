"use client";
import { useCallback, useLayoutEffect, useRef } from "react";

/**
 * KEX-10: return keyboard focus to the control that opened a dialog when it closes (Escape, ✕, overlay, Cancel).
 * Radix only restores focus to a <Dialog.Trigger>; our dialogs are opened programmatically (controlled `open`), so
 * without this focus falls back to <body> and keyboard users lose their place.
 * Usage: `const onCloseAutoFocus = useReturnFocus(open)` → `<Dialog.Content onCloseAutoFocus={onCloseAutoFocus}>`.
 */
export function useReturnFocus(open: boolean) {
  const opener = useRef<HTMLElement | null>(null);
  // Layout effect: runs before Radix moves focus into the dialog (its focus scope mounts in a passive effect).
  useLayoutEffect(() => {
    if (open) {
      const el = document.activeElement;
      opener.current = el instanceof HTMLElement && el !== document.body ? el : null;
    }
  }, [open]);
  return useCallback((e: Event) => {
    const el = opener.current;
    opener.current = null;
    if (el && el.isConnected) { e.preventDefault(); el.focus({ preventScroll: true }); }
  }, []);
}
