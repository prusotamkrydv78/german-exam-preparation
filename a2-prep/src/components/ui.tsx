// Shared building blocks so every page looks and spaces the same.
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";

export function Page({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <div className={`mx-auto px-4 pt-5 sm:px-8 sm:pt-8 ${wide ? "max-w-7xl" : "max-w-5xl"}`}>{children}</div>;
}

export function PageHead({ title, meta, back, aside }: { title: string; meta?: ReactNode; back?: { href: string; label: string }; aside?: ReactNode }) {
  return (
    <header className="mb-6">
      {back && (
        <Link href={back.href} className="-ml-1 mb-2 inline-flex h-8 items-center gap-1 text-sm text-muted transition-colors hover:text-ink">
          <ChevronLeft size={16} strokeWidth={1.5} aria-hidden />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-4xl font-bold leading-[1.1] text-balance">{title}</h1>
          {meta && <p className="mt-1.5 max-w-2xl text-lg leading-snug text-muted">{meta}</p>}
        </div>
        {aside}
      </div>
    </header>
  );
}

/** The top of a page where the student learns: morning sky, a large title, and the next thing to do. */
export function SkyHead({ back, title, children }: { back?: { href: string; label: string }; title: string; children?: ReactNode }) {
  return (
    <header className="bg-[var(--scene-sky)]">
      <div className="mx-auto max-w-5xl px-4 pb-7 pt-5 sm:px-8 sm:pb-9 sm:pt-7">
        {back && <Link href={back.href} className="-ml-1 mb-3 inline-flex min-h-9 items-center gap-1 font-medium underline-offset-4 hover:underline"><ChevronLeft size={18} strokeWidth={2} className="shrink-0" aria-hidden />{back.label}</Link>}
        <h1 className="text-4xl font-extrabold leading-none text-balance sm:text-6xl">{title}</h1>
        {children}
      </div>
    </header>
  );
}

export function SectionTitle({ title, meta }: { title: string; meta?: ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-4">
      <h2 className="text-xl font-bold">{title}</h2>
      {meta && <span className="text-sm tabular-nums text-muted">{meta}</span>}
    </div>
  );
}

export const btn = {
  sign:
    "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-on-mark px-6 font-medium text-white transition-opacity hover:opacity-85",
  /** The next thing to do. One on a screen. */
  go:
    "inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-mark px-8 text-lg font-semibold text-on-mark transition-transform active:scale-[0.98]",
  primary:
    "inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-ink px-5 font-medium text-paper transition-[opacity,transform] hover:opacity-90 active:scale-[0.98] disabled:opacity-35",
  secondary:
    "inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-5 font-medium transition-colors hover:bg-tint",
  small:
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm font-medium transition-colors hover:bg-tint",
};

export const panel = "rounded-xl border border-line bg-surface";

/** A German town sign. One on a screen at most: it marks the next thing to do. */
export function Sign({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className="block rounded-xl bg-mark p-1.5 text-on-mark"><span className={`block rounded-md border-[3px] border-on-mark p-4 sm:px-6 sm:py-5 ${className}`}>{children}</span></span>;
}

export function Bar({ value, total, className = "", onSign = false, onSky = false }: { value: number; total: number; className?: string; onSign?: boolean; onSky?: boolean }) {
  return (
    <span className={`block h-1.5 overflow-hidden rounded-full ${onSign ? "bg-on-mark/20" : onSky ? "bg-ink/20" : "bg-tint"} ${className}`} aria-hidden>
      <span className={`block h-full w-full origin-left transition-transform duration-300 ${onSign ? "bg-on-mark" : onSky ? "bg-ink" : "bg-good"}`} style={{ transform: `scaleX(${total ? value / total : 0})` }} />
    </span>
  );
}
