import type { Metadata } from "next";
import { StageList } from "@/components/Learn";

export const metadata: Metadata = { title: "Learn" };

export default function P() {
  return <div className="-mb-12"><StageList /></div>;
}
