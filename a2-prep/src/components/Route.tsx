// The road from the first Hallo to the exam. It is the one shape that shows progress in this app:
// a line with stops. Done stops are filled, the yellow town sign is where the student is now.
import Link from "next/link";
import type { ReactNode } from "react";
import { Check, ChevronRight, Flag } from "lucide-react";
import { Bar, Sign, btn } from "./ui";

export type StopProps = {
  state: "done" | "here" | "ahead";
  mark: ReactNode; // the number or icon of a stop that is not done
  title: string;
  meta: ReactNode;
  side?: string; // short text at the end of the row, like 2 / 8
  action?: string; // the words on the button of the sign
  pic?: ReactNode; // a picture of what happens there
  progress?: { value: number; total: number };
  href?: string;
  run?: () => void;
};

export function Road({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <ol className={className}>{children}</ol>;
}

export function Stop({ state, mark, title, meta, side, action = "Start", pic, progress, href, run }: StopProps) {
  const here = state === "here";
  const inside = here ? (
    <Sign className="sm:flex sm:items-center sm:gap-6">
      {pic && <span className="mb-4 block shrink-0 sm:mb-0 sm:w-64">{pic}</span>}
      <span className="block min-w-0 flex-1">
        <span className="block font-sign text-2xl font-bold leading-tight sm:text-3xl">{title}</span>
        <span className="mt-1 block leading-snug">{meta}</span>
        {progress && progress.value > 0 && <span className="mt-3 flex items-center gap-3 text-sm font-medium tabular-nums"><Bar onSign value={progress.value} total={progress.total} className="max-w-56 flex-1" />{progress.value} of {progress.total} done</span>}
      </span>
      <span className={`${btn.sign} mt-4 w-full sm:mt-0 sm:w-auto`}>{action}</span>
    </Sign>
  ) : (
    <span className="flex min-h-16 items-center gap-4 rounded-lg px-3 py-2.5 transition-colors group-hover:bg-tint">
      {pic && <span className="hidden w-32 shrink-0 text-[0px] sm:block [&_.rounded-md]:hidden">{pic}</span>}
      <span className="min-w-0 flex-1"><span className={`block font-sign text-xl font-bold leading-snug ${state === "done" ? "text-muted" : ""}`}>{title}</span><span className="block text-ui leading-snug text-muted">{meta}</span></span>
      {side && <span className="shrink-0 text-sm tabular-nums text-muted">{side}</span>}
      <ChevronRight size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
    </span>
  );
  const cls = `group block w-full rounded-xl text-left ${here ? "transition-transform active:scale-[0.99]" : ""}`;
  return (
    <li className={`road relative pl-11 sm:pl-14 ${here ? "py-3" : "py-0.5"}`} data-state={state}>
      <span aria-hidden className={`absolute left-0 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-semibold tabular-nums ${here ? "top-9 border-on-mark bg-mark text-on-mark" : state === "done" ? "top-4 border-ink bg-ink text-paper" : "top-4 border-line bg-paper text-muted"}`}>
        {state === "done" ? <Check size={16} strokeWidth={2.5} /> : mark}
      </span>
      {state === "done" && <span className="sr-only">Done: </span>}
      {href ? <Link href={href} className={cls}>{inside}</Link> : <button onClick={run} className={cls}>{inside}</button>}
    </li>
  );
}

/** Where the road leads: the exam of the level. */
export function Goal({ title, meta, href }: { title: string; meta: string; href: string }) {
  return (
    <div className="relative pl-11 pt-3 sm:pl-14">
      <span aria-hidden className="absolute left-0 top-7 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-paper"><Flag size={15} strokeWidth={2} /></span>
      <Link href={href} className="flex items-center gap-4 rounded-xl border-2 border-ink px-5 py-4 transition-colors hover:bg-tint">
        <span className="min-w-0 flex-1"><span className="block font-sign text-2xl font-bold leading-tight">{title}</span><span className="block text-muted">{meta}</span></span>
        <ChevronRight size={20} strokeWidth={1.5} className="shrink-0" aria-hidden />
      </Link>
    </div>
  );
}
