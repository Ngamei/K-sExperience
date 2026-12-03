import type { Metadata } from "next";
import { Suspense } from "react";
import { TestBusinessPage } from "@/components/partner/test-business-page";
export const metadata: Metadata = { title: "[SAMPLE] Trang thử nghiệm · Test business", robots: { index: false } };
export default function Page() { return <Suspense><TestBusinessPage /></Suspense>; }
