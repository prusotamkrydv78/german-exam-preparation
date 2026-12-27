import type { Metadata } from "next";
import Calendar from "@/components/Calendar";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Sprechen Teil 3" };

export default function CalendarPage() {
  return <Page><PageHead back={{ href: "/sprechen", label: "Sprechen" }} title="Find a time together" meta="Teil 3: two people with different calendars plan something" /><Calendar /></Page>;
}
