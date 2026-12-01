/**
 * D130 — national flags for the Country & city choice, drawn as SVG (flags are public domain; emoji flags show as
 * letters on Windows). 3:2 viewBox; shown clipped to a circle or rounded rectangle by the caller.
 */
export function Flag({ code, className }: { code: string; className?: string }) {
  const common = { viewBox: "0 0 30 20", className, "aria-hidden": true, preserveAspectRatio: "xMidYMid slice" as const };
  if (code === "VN")
    return (
      <svg {...common} data-flag="VN">
        <rect width="30" height="20" fill="#DA251D" />
        <polygon points="0.000,-1.000 0.225,-0.309 0.951,-0.309 0.363,0.118 0.588,0.809 0.000,0.382 -0.588,0.809 -0.363,0.118 -0.951,-0.309 -0.225,-0.309" transform="translate(15 10) scale(6)" fill="#FFFF00" />
      </svg>
    );
  if (code === "TH")
    return (
      <svg {...common} data-flag="TH">
        <rect width="30" height="20" fill="#A51931" />
        <rect y="3.333" width="30" height="13.333" fill="#F4F5F8" />
        <rect y="6.667" width="30" height="6.667" fill="#2D2A4A" />
      </svg>
    );
  if (code === "MY")
    return (
      <svg {...common} data-flag="MY">
        <rect width="30" height="20" fill="#FFFFFF" />
        {Array.from({ length: 7 }, (_, i) => <rect key={i} y={(i * 2 * 20) / 14} width="30" height={20 / 14} fill="#CC0001" />)}
        <rect width="15" height="11.43" fill="#010066" />
        <circle cx="5.6" cy="5.7" r="3.6" fill="#FFCC00" />
        <circle cx="6.6" cy="5.7" r="3.0" fill="#010066" />
        <polygon points="0.000,-1.000 0.111,-0.487 0.434,-0.901 0.312,-0.391 0.782,-0.623 0.450,-0.217 0.975,-0.223 0.500,0.000 0.975,0.223 0.450,0.217 0.782,0.623 0.312,0.391 0.434,0.901 0.111,0.487 0.000,1.000 -0.111,0.487 -0.434,0.901 -0.312,0.391 -0.782,0.623 -0.450,0.217 -0.975,0.223 -0.500,0.000 -0.975,-0.223 -0.450,-0.217 -0.782,-0.623 -0.312,-0.391 -0.434,-0.901 -0.111,-0.487" transform="translate(10.2 5.7) scale(2.6)" fill="#FFCC00" />
      </svg>
    );
  return null;
}
