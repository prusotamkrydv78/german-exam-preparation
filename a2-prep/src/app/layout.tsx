import type { Metadata, Viewport } from "next";
import { Geist, Source_Serif_4 } from "next/font/google";
import { BottomNav, MobileTop, Sidebar } from "@/components/Nav";
import Offline, { Sync } from "@/components/Offline";
import { SITE } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const serif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${SITE}: learn German A1 and A2`, template: `%s · ${SITE}` },
  description: "Learn German step by step and together, from your first word (A1) to A2, with Nepali meanings.",
  appleWebApp: { capable: true, title: "German Prep", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f5" },
    { media: "(prefers-color-scheme: dark)", color: "#141415" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${serif.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-3 focus:py-2 focus:text-paper">
          Skip to content
        </a>
        <div className="md:flex">
          <Sidebar />
          <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
            <MobileTop />
            <main id="main" className="flex-1 pb-12">{children}</main>
            <footer className="px-4 pb-24 text-xs leading-relaxed text-muted sm:px-8 md:pb-6">
              <p className="mx-auto max-w-5xl border-t border-line pt-4">
                {SITE} is a free, independent study site, not affiliated with or endorsed by the Goethe-Institut.
                All practice texts are original. Check official exam details with your exam centre.
              </p>
            </footer>
          </div>
        </div>
        <BottomNav />
        <Offline />
        <Sync />
      </body>
    </html>
  );
}
