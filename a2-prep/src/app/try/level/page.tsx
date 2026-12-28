import type { Metadata } from "next";
import { TryLevel } from "@/components/Try";

export const metadata: Metadata = { title: "What is my German level?", description: "10 short questions show if you should start with A1 or A2. Free, without an account." };
export default function P() { return <TryLevel />; }
