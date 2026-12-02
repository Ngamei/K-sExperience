import type { Metadata, Viewport } from "next";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource-variable/fraunces/index.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import { AppShell } from "@/components/shell/app-shell";
import { Providers } from "@/components/shell/providers";
import { FoodDataProvider } from "@/components/food/food-data";
import { appearanceVars, NEON_ORDER } from "@/lib/appearance";
import { THEMES } from "@/experiences/registry";

/** D179: before React loads, paint the saved appearance (Food colours; the shell re-tints for other experiences). */
const EARLY_VARS = {
  dark: appearanceVars(THEMES.food, "dark"),
  neon: Object.fromEntries(NEON_ORDER.map((n) => [n, appearanceVars(THEMES.food, "neon", n)])),
};
const EARLY_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("ks-experience-user")||"{}").state||{},a=s.appearance,V=${JSON.stringify(EARLY_VARS)},v=a==="dark"?V.dark:a==="neon"?V.neon[s.neon]||V.neon.aqua:null;if(v){var e=document.documentElement;e.setAttribute("data-appearance",a);for(var k in v)e.style.setProperty(k,v[k])}}catch(_){}`;

export const metadata: Metadata = {
  title: { default: "K's Experience — Vietnamese Food", template: "%s · K's Experience" },
  description: "Explore Vietnam. Experience it in Sài Gòn. A dish-first guide to Vietnamese regional cuisine and where to taste it in Ho Chi Minh City.",
  applicationName: "K's Experience",
  appleWebApp: { capable: true, title: "K's Experience", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#294C3D", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  // Dataset provenance (seed/master counts) is shown in Admin → Overview, not in the consumer shell.
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: EARLY_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <Providers>
          <AppShell>
            <FoodDataProvider>{children}</FoodDataProvider>
          </AppShell>
        </Providers>
      </body>
    </html>
  );
}
