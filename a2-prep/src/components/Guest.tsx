"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGuest } from "@/lib/plan";
import { Meeting } from "./People";
import { btn } from "./ui";

/** After a result: the one next step for a visitor. Students with an account never see it. */
export function SaveNudge({ next, text = "Keep this result and get your own learning plan" }: { next?: string; text?: string }) {
  const guest = useGuest(), path = usePathname();
  if (!guest) return null;
  return (
    <section aria-label="Free account" className="my-5 flex flex-col gap-4 rounded-xl bg-[var(--scene-sky)] p-5 sm:flex-row sm:items-center sm:p-6">
      <p className="flex-1 text-lg font-semibold leading-snug">{text}<span className="block text-base font-normal">Free. No email and no phone number</span></p>
      <Link href={`/join?next=${encodeURIComponent(next ?? path)}`} className={btn.go}>Create a free account</Link>
    </section>
  );
}

/** From lesson 2 on the course needs a free account. */
export function Gate({ children }: { children: ReactNode }) {
  const guest = useGuest(), path = usePathname();
  if (!guest) return children;
  return (
    <section aria-label="Free account" className="max-w-xl overflow-hidden rounded-xl border border-line bg-surface">
      <Meeting place="class" left="Anil" right="Maya" now={null} className="rounded-none!" />
      <div className="p-5 sm:p-7">
        <h2 className="text-3xl font-bold leading-tight">Go on with a free account</h2>
        <p className="mt-2 text-lg leading-snug">Your progress stays safe, and you get a plan for your days. No email and no phone number.</p>
        <Link href={`/join?next=${encodeURIComponent(path)}`} className={`${btn.go} mt-5 w-full`}>Create a free account</Link>
        <p className="mt-4 text-center"><Link href={`/login?next=${encodeURIComponent(path)}`} className="underline underline-offset-4">I have an account</Link></p>
      </div>
    </section>
  );
}
