import type { Metadata } from "next";
import { Suspense } from "react";
import Welcome from "@/components/Welcome";

export const metadata: Metadata = { title: "Your plan", robots: { index: false } };
export default function P() { return <Suspense><Welcome /></Suspense>; }
