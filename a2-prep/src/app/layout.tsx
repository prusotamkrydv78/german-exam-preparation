import type { Metadata } from "next";
import { Geist, Source_Serif_4 } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const serif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "A2 Prep Nepal", template: "%s · A2 Prep Nepal" },
  description:
    "Free, clear practice for the Goethe-Zertifikat A2 exam, made for learners in Nepal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${serif.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="border-b border-line bg-paper/90 backdrop-blur sticky top-0 z-10">
          <div className="mx-auto max-w-5xl px-5 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <span className="rounded-md bg-accent text-paper px-1.5 py-0.5 text-sm">A2</span>
              Prep Nepal
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link href="/lesen" className="rounded-md px-3 py-1.5 hover:bg-tint">
                Lesen
              </Link>
              <Link href="/vocab" className="rounded-md px-3 py-1.5 hover:bg-tint">
                Wörter
              </Link>
              <span className="rounded-md px-3 py-1.5 text-muted/60 hidden sm:inline" title="Coming soon">
                Hören
              </span>
              <span className="rounded-md px-3 py-1.5 text-muted/60 hidden sm:inline" title="Coming soon">
                Schreiben
              </span>
              <span className="rounded-md px-3 py-1.5 text-muted/60 hidden sm:inline" title="Coming soon">
                Sprechen
              </span>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line">
          <p className="mx-auto max-w-5xl px-5 py-6 text-xs text-muted leading-relaxed">
            A2 Prep Nepal is a free, independent study site. It is not affiliated with or endorsed
            by the Goethe-Institut. All practice texts are original. Always check official exam
            details with your exam centre.
          </p>
        </footer>
      </body>
    </html>
  );
}
