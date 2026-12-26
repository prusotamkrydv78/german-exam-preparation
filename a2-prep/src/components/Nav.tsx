"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type Item = { href: string; label: string; icon: ReactNode; soon?: boolean };

const I = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  read: <><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" /><path d="M8 7h6M8 11h6" /></>,
  words: <><path d="M4 7V5h16v2" /><path d="M12 5v14" /><path d="M9 19h6" /></>,
  review: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
  test: <><path d="M9 11l3 3 8-8" /><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" /></>,
};
const Icon = ({ d }: { d: ReactNode }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {d}
  </svg>
);

const MAIN: Item[] = [
  { href: "/", label: "Home", icon: <Icon d={I.home} /> },
  { href: "/lesen", label: "Lesen", icon: <Icon d={I.read} /> },
  { href: "/vocab", label: "Wörter", icon: <Icon d={I.words} /> },
  { href: "/vocab/review", label: "Review", icon: <Icon d={I.review} /> },
  { href: "/class", label: "Class", icon: <Icon d={I.test} /> },
];
const SOON = ["Hören", "Schreiben", "Sprechen"];

function useActive() {
  const path = usePathname();
  return (href: string) => {
    if (href === "/") return path === "/";
    if (href === "/vocab") return path.startsWith("/vocab") && !path.startsWith("/vocab/review");
    return path.startsWith(href);
  };
}

export function TopNav() {
  const active = useActive();
  return (
    <nav className="hidden md:flex items-center gap-1 text-sm" aria-label="Main">
      {MAIN.slice(1).map((it) => (
        <Link
          key={it.href}
          href={it.href}
          aria-current={active(it.href) ? "page" : undefined}
          className={`rounded-lg px-3 py-1.5 transition-colors ${active(it.href) ? "bg-tint font-semibold text-ink" : "text-muted hover:text-ink"}`}
        >
          {it.label}
        </Link>
      ))}
      <span className="mx-2 h-4 w-px bg-line" aria-hidden />
      {SOON.map((s) => (
        <span key={s} className="px-2 py-1.5 text-muted/50" title="Coming soon">
          {s}
        </span>
      ))}
    </nav>
  );
}

export function BottomNav() {
  const active = useActive();
  return (
    <nav
      aria-label="Main"
      className="md:hidden fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-5">
        {MAIN.map((it) => {
          const on = active(it.href);
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={on ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${on ? "text-accent font-semibold" : "text-muted"}`}
              >
                {it.icon}
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
