import type { Metadata, Viewport } from "next";
import { Geist, Source_Serif_4 } from "next/font/google";
import Link from "next/link";
import { BottomNav, TopNav } from "@/components/Nav";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const serif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "A2 Prep Nepal", template: "%s · A2 Prep Nepal" },
  description: "Free, clear practice for the Goethe-Zertifikat A2 exam, made for learners in Nepal.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf7" },
    { media: "(prefers-color-scheme: dark)", color: "#121417" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${serif.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-3 focus:py-2 focus:text-paper">
          Skip to content
        </a>
        <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <span className="rounded-md bg-accent px-1.5 py-0.5 text-sm text-paper">A2</span>
              Prep Nepal
            </Link>
            <TopNav />
          </div>
        </header>

        <main id="main" className="flex-1 pb-24 md:pb-16">{children}</main>

        <footer className="border-t border-line pb-20 md:pb-0">
          <div className="mx-auto max-w-6xl px-5 py-6 text-xs text-muted leading-relaxed">
            A2 Prep Nepal is a free, independent study site. It is not affiliated with or endorsed by the
            Goethe-Institut. All practice texts are original. Always check official exam details with your
            exam centre.
          </div>
        </footer>
        <BottomNav />
      </body>
    </html>
  );
}
