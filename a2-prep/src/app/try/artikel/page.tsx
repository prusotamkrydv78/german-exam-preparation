import type { Metadata } from "next";
import { TryArtikel } from "@/components/Try";

export const metadata: Metadata = { title: "der, die or das? One minute", description: "How many German nouns can you get right in one minute? Free, without an account." };
export default function P() { return <TryArtikel />; }
