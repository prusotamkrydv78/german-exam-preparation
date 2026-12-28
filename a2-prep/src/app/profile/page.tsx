import type { Metadata } from "next";
import Profile from "@/components/Profile";

export const metadata: Metadata = { title: "Your profile", robots: { index: false } };
export default function P() { return <Profile />; }
