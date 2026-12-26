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
          <h1 className="text-[1.75rem] font-medium leading-tight tracking-tight text-balance">{title}</h1>
          {meta && <p className="mt-1 max-w-2xl text-[15px] leading-relaxed text-muted">{meta}</p>}
        </div>
        {aside}
      </div>
    </header>
  );
}

export function SectionTitle({ title, meta }: { title: string; meta?: ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-4">
      <h2 className="text-lg font-medium">{title}</h2>
      {meta && <span className="text-sm tabular-nums text-muted">{meta}</span>}
    </div>
  );
}

export const btn = {
  primary:
    "inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-ink px-5 font-medium text-paper transition-[opacity,transform] hover:opacity-90 active:scale-[0.98] disabled:opacity-35",
  secondary:
    "inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-5 font-medium transition-colors hover:bg-tint",
  small:
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm font-medium transition-colors hover:bg-tint",
};

export const panel = "rounded-2xl border border-line bg-surface";

export function Bar({ value, total, className = "" }: { value: number; total: number; className?: string }) {
  return (
    <div className={`h-1.5 overflow-hidden rounded-full bg-tint ${className}`} aria-hidden>
      <div className="h-full w-full origin-left bg-good transition-transform duration-300" style={{ transform: `scaleX(${total ? value / total : 0})` }} />
    </div>
  );
}
