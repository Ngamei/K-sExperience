"use client";
/**
 * One Share button for every public page (business profiles, dishes, module items).
 * Uses the device share sheet where available, otherwise copies the page link and says so.
 */
import { Share2 } from "lucide-react";
import { useState } from "react";
import { businessDict } from "@/lib/i18n/business-dict";
import { useT } from "@/lib/i18n/use-t";
import { Button, type ButtonProps } from "./button";

export function ShareButton({ title, testid = "action-share", variant = "outline", size, className }: {
  title: string; testid?: string; variant?: ButtonProps["variant"]; size?: ButtonProps["size"]; className?: string;
}) {
  const { locale } = useT();
  const s = businessDict(locale);
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    } catch { /* cancelled or blocked */ }
  };
  return (
    <Button variant={variant} size={size} className={className} onClick={share} data-testid={testid}>
      <Share2 /> <span aria-live="polite">{copied ? s.copied : s.share}</span>
    </Button>
  );
}
