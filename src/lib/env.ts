/**
 * Development / designated-testing data tools. Inlined at build time.
 * NEXT_PUBLIC_DEV_DATA=1 → fictional sample venues (always SAMPLE-labelled) can be shown, plus dev-only
 * dataset notices. Unset (production, default `npm run build`) → samples are not shipped at all.
 */
export const DEV_DATA = process.env.NEXT_PUBLIC_DEV_DATA === "1";

/**
 * D152 — staging: Vercel preview deployments (NEXT_PUBLIC_VERCEL_ENV=preview, exposed by Vercel at build time) and
 * development/test builds. Features not accurate enough for the live site show only here.
 */
export const STAGING = DEV_DATA || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview" || process.env.NEXT_PUBLIC_STAGING === "1";
