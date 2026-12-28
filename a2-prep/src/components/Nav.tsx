"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, CalendarCheck, CircleUserRound, ClipboardCheck, GraduationCap, Headphones, MessageCircle, MessagesSquare, Milestone, PenLine, RotateCcw, Settings, Users, WholeWord } from "lucide-react";
import { ALL_WORDS } from "@/data/allWords";
import { isDue, useProgress } from "@/lib/vocabProgress";
import { useDaysLeft, useExamOver } from "@/lib/examDate";
import { lang } from "@/lib/settings";
import { useMe } from "@/lib/me";
import { unread } from "@/lib/sync";
import { SITE } from "@/lib/site";
import { PUBLIC } from "@/lib/edition";
import { LevelSwitch } from "./Level";

// main: also in the bar at the bottom of a phone. The side menu has three groups, each starting at a page in STARTS.
const STARTS: Record<string, string> = { "/exam": "Exam practice", "/groups": "Learn together" };
const ITEMS = [
  { href: "/", label: "Today", ne: "आज", Icon: CalendarCheck, main: true },
  { href: "/learn", label: "Learn", ne: "सिक्ने", Icon: Milestone, main: true },
  { href: "/vocab/review", label: "Review", ne: "दोहोर्‍याउने", Icon: RotateCcw, main: true },
  { href: "/vocab", label: "All words", ne: "सबै शब्द", Icon: WholeWord, main: false },
  { href: "/exam", label: "Exam", ne: "परीक्षा", Icon: ClipboardCheck, main: false },
  { href: "/lesen", label: "Lesen", Icon: BookOpenText, main: false },
  { href: "/hoeren", label: "Hören", Icon: Headphones, main: false },
  { href: "/schreiben", label: "Schreiben", Icon: PenLine, main: false },
  { href: "/sprechen", label: "Sprechen", Icon: MessageCircle, main: false },
  { href: "/groups", label: "Groups", ne: "समूह", Icon: Users, main: true },
  { href: "/community", label: "Community", ne: "समुदाय", Icon: MessagesSquare, main: true },
  ...(PUBLIC ? [] : [{ href: "/class", label: "Class", Icon: GraduationCap, main: false }]),
];

function useNav() {
  const path = usePathname();
  const progress = useProgress();
  const news = unread.use(), me = useMe();
  const due = ALL_WORDS.filter((w) => isDue(progress, w.id)).length;
  const nepali = lang.use() === "ne";
  return ITEMS.map((it) => ({
    ...it,
    // Lesen, Hören and so on keep their German name: that is what the exam calls them
    label: nepali && "ne" in it ? it.ne : it.label,
    l: nepali && "ne" in it ? "ne" : undefined,
    due: it.href === "/vocab/review" ? due : 0,
    news: it.href === "/groups" && news && !!me,
    on:
      it.href === "/"
        ? path === "/"
        : it.href === "/vocab"
          ? path.startsWith("/vocab") && !path.startsWith("/vocab/review")
          : path.startsWith(it.href),
  }));
}

export function Logo() {
  return (
    <span className="flex items-center justify-between gap-3 whitespace-nowrap">
      <Link href="/" aria-label={SITE} className="font-sign text-lg font-bold">German Prep</Link>
      <LevelSwitch />
    </span>
  );
}

export function Sidebar() {
  const items = useNav();
  const due = items.find((x) => x.due)?.due ?? 0;
  // the number on the icon of the installed app; other browsers don't have it
  useEffect(() => { if ("setAppBadge" in navigator) (due ? navigator.setAppBadge(due) : navigator.clearAppBadge()).catch(() => {}); }, [due]);
  const days = useDaysLeft(), over = useExamOver();
  const me = useMe();
  return (
    <aside className="app-chrome sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line px-4 py-5 md:flex">
      <div className="pl-2"><Logo /></div>
      <nav aria-label="Main" className="mt-7">
        <ul className="space-y-0.5">
          {items.map(({ href, label, l, Icon, on, due, news }) => (
            <li key={href}>
              {STARTS[href] && <p className="mb-1 mt-5 px-2 text-sm font-medium">{STARTS[href]}</p>}
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={`flex h-9 items-center gap-2.5 rounded-lg px-2 text-ui transition-colors ${on ? "bg-tint font-medium text-ink" : "text-muted hover:bg-tint hover:text-ink"}`}
              >
                <Icon size={18} strokeWidth={1.5} aria-hidden />
                <span lang={l} className="flex-1">{label}</span>
                {due > 0 && <span className="text-sm tabular-nums text-muted" aria-label={`${due} due`}>{due > 60 ? "60+" : due}</span>}
                {news && <span className="h-2 w-2 rounded-full bg-ink" role="img" aria-label="New messages" />}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Link href={me ? "/profile" : "/login"} className="mt-auto flex h-9 items-center gap-2.5 rounded-lg px-2 text-ui text-muted transition-colors hover:bg-tint hover:text-ink">
        <CircleUserRound size={18} strokeWidth={1.5} aria-hidden /><span className="truncate">{me ? me.name : "Log in"}</span>
      </Link>
      <Link href="/settings" className="flex h-9 items-center gap-2.5 rounded-lg px-2 text-ui text-muted transition-colors hover:bg-tint hover:text-ink">
        <Settings size={18} strokeWidth={1.5} aria-hidden />Settings
      </Link>
      <p className="mt-3 px-2 text-sm text-muted">{days === null || over ? " " : days === 0 ? "Your exam is today" : `${days} ${days === 1 ? "day" : "days"} to the exam`}</p>
    </aside>
  );
}

export function MobileTop() {
  const me = useMe();
  const days = useDaysLeft(), over = useExamOver();
  return (
    <header className="app-chrome flex h-13 items-center justify-between border-b border-line px-4 md:hidden">
      <Logo />
      <span className="flex items-center gap-1">
        <span className="text-sm tabular-nums text-muted max-[359px]:hidden">{days === null || over ? "" : days === 0 ? "Exam today" : `${days} ${days === 1 ? "day" : "days"}`}</span>
        <Link href={me ? "/profile" : "/login"} aria-label={me ? "Your profile" : "Log in"} className="flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink"><CircleUserRound size={20} strokeWidth={1.5} aria-hidden /></Link>
        <Link href="/settings" aria-label="Settings" className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink"><Settings size={20} strokeWidth={1.5} aria-hidden /></Link>
      </span>
    </header>
  );
}

export function BottomNav() {
  const items = useNav().filter((x) => x.main);
  return (
    <nav aria-label="Main" className="app-chrome fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className={"grid grid-cols-5"}>
        {items.map(({ href, label, l, Icon, on, due, news }) => (
          <li key={href}>
            <Link href={href} aria-current={on ? "page" : undefined} className={`flex h-15 flex-col items-center justify-center gap-0.5 text-xs ${on ? "font-medium text-ink" : "text-muted"}`}>
              <span className={`relative rounded-full px-3.5 py-0.5 transition-colors ${on ? "bg-mark text-on-mark" : ""}`}>
                <Icon size={20} strokeWidth={1.5} aria-hidden />
                {(due > 0 || news) && !on && <span className="absolute right-2 top-0 h-2 w-2 rounded-full bg-ink" aria-hidden />}
              </span>
              <span lang={l}>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
