import type { Metadata } from "next";
import { Suspense } from "react";
import { WatchFeed } from "@/components/media/watch-feed";
export const metadata: Metadata = { title: "Watch" };
export default function Page() { return <Suspense><WatchFeed /></Suspense>; }
