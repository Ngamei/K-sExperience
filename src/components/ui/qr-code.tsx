"use client";
/** A QR code drawn as one SVG path, made in the browser from the text (src/lib/payments/qr.ts). No image service. */
import { useMemo } from "react";
import { qrMatrix } from "@/lib/payments/qr";

export function QrCode({ text, size = 168, label, testid }: { text: string; size?: number; label: string; testid?: string }) {
  const { d, n } = useMemo(() => {
    const m = qrMatrix(text);
    const q = 4; // quiet zone
    let path = "";
    m.forEach((row, y) => row.forEach((dark, x) => { if (dark) path += `M${x + q} ${y + q}h1v1h-1z`; }));
    return { d: path, n: m.length + q * 2 };
  }, [text]);
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${n} ${n}`} width={size} height={size} shapeRendering="crispEdges" className="shrink-0 rounded-lg bg-white" data-testid={testid} data-payload={text}>
      <rect width={n} height={n} fill="#fff" />
      <path d={d} fill="#292d29" />
    </svg>
  );
}
