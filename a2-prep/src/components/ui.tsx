// Shared building blocks so every page looks and spaces the same.
import Link from "next/link";
import type { ReactNode } from "react";

export function Container({ children, size = "md", className = "" }: { children: ReactNode; size?: "sm" | "md" | "lg"; className?: string }) {
  const w = { sm: "max-w-3xl", md: "max-w-5xl", lg: "max-w-6xl" }[size];
  return <div className={`mx-auto ${w} px-5 ${className}`}>{children}</div>;
}

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((c, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden className="text-line">/</span>}
            {c.href ? (
              <Link href={c.href} className="hover:text-ink">{c.label}</Link>
            ) : (
              <span className="text-ink" aria-current="page">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeader({
  crumbs,
  eyebrow,
  title,
  description,
  aside,
}: {
  crumbs?: Crumb[];
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="pt-8 pb-8 sm:pt-10">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <div className={`flex items-start justify-between gap-6 ${crumbs ? "mt-6" : ""}`}>
        <div className="min-w-0">
          {eyebrow && <p className="text-sm font-medium text-accent">{eyebrow}</p>}
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-balance">{title}</h1>
          {description && <div className="mt-3 max-w-2xl text-lg text-muted leading-relaxed">{description}</div>}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </header>
  );
}

export function SectionTitle({ title, meta, id }: { title: string; meta?: ReactNode; id?: string }) {
  return (
    <div id={id} className="flex items-baseline justify-between gap-4 border-b border-line pb-3 mb-5 scroll-mt-24">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {meta && <span className="text-sm text-muted">{meta}</span>}
    </div>
  );
}

export function Card({ children, href, className = "", tone = "plain" }: { children: ReactNode; href?: string; className?: string; tone?: "plain" | "tint" | "accent" }) {
  const tones = {
    plain: "border border-line bg-surface",
    tint: "bg-tint",
    accent: "bg-accent-soft",
  };
  const base = `rounded-2xl p-5 ${tones[tone]} ${className}`;
  if (href)
    return (
      <Link href={href} className={`group block ${base} transition-colors hover:border-accent ${tone !== "plain" ? "hover:bg-line" : ""}`}>
        {children}
      </Link>
    );
  return <div className={base}>{children}</div>;
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
      {hint && <div className="mt-1 text-sm">{hint}</div>}
    </div>
  );
}

const btn = {
  primary: "bg-accent text-paper hover:opacity-90",
  dark: "bg-ink text-paper hover:opacity-90",
  ghost: "border border-line bg-surface hover:border-ink/40",
};
export function ButtonLink({ href, children, variant = "primary", className = "" }: { href: string; children: ReactNode; variant?: keyof typeof btn; className?: string }) {
  return (
    <Link href={href} className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-medium transition ${btn[variant]} ${className}`}>
      {children}
    </Link>
  );
}

export function Bullets({ items, tone }: { items: string[]; tone?: "warn" }) {
  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={it} className="flex gap-3 leading-relaxed">
          <span className={`mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full ${tone === "warn" ? "bg-accent" : "bg-muted"}`} />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}
