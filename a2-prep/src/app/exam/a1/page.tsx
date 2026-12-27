import type { Metadata } from "next";
import Exam from "@/components/Exam";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "A1 practice exam" };

export default function ExamPage() {
  return <Page wide><PageHead back={{ href: "/exam", label: "Exam" }} title="Practice exam A1" /><Exam level="a1" /></Page>;
}
