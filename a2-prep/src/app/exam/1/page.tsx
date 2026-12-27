import type { Metadata } from "next";
import Exam from "@/components/Exam";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "A2 practice exam" };

export default function ExamPage() {
  return <Page wide><PageHead back={{ href: "/exam", label: "Exam" }} title="Practice exam A2" /><Exam level="a2" /></Page>;
}
