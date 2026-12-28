import type { Metadata } from "next";
import { TryLesson } from "@/components/Try";

export const metadata: Metadata = { title: "Your first German lesson", description: "Meet Anil and Maya and say who you are in German. Free, about 10 minutes, without an account." };
export default function P() { return <TryLesson />; }
