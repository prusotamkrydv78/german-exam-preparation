import type { Metadata } from "next";
import ExamHub from "@/components/ExamHub";
import { ByLevel } from "@/components/Level";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Exam" };

export default function ExamHubPage() {
  return <Page><PageHead title="Exam" meta={<ByLevel a1="Start Deutsch 1: you need 60 of 100 points" a2="Goethe-Zertifikat A2: you need 45 of 75 points in the written part and 15 of 25 in speaking" />} /><ExamHub /></Page>;
}
