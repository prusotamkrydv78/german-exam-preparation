import type { Metadata } from "next";
import ExamHub from "@/components/ExamHub";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Exam" };

export default function ExamHubPage() {
  return <Page><PageHead title="Exam" meta="You need 45 of 75 points in the written part and 15 of 25 in speaking" /><ExamHub /></Page>;
}
