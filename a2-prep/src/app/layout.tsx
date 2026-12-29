import type { Metadata, Viewport } from "next";
import { Figtree, Gabarito, Source_Serif_4 } from "next/font/google";
import { BottomNav, MobileTop, Sidebar } from "@/components/Nav";
import Dictionary from "@/components/Dictionary";
import Offline, { Sync } from "@/components/Offline";
import { SITE, SITE_URL } from "@/lib/site";
import "./globals.css";

const sans = Figtree({ variable: "--font-text", subsets: ["latin"] });
const sign = Gabarito({ variable: "--font-title", subsets: ["latin"] });
const serif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: { siteName: SITE, type: "website", locale: "en" },
  twitter: { card: "summary_large_image" },
  title: { default: `${SITE}: learn German, explained in Nepali`, template: `%s · ${SITE}` },
  description: "Free German course for A1 and A2 with Nepali explanations, sound and practice for all four parts of the exam.",
  appleWebApp: { capable: true, title: "German Prep", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f7f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1a1c" },
  ],
};

// Runs before the page is painted: who has started learning must not see the product page flash by.
// Everyone else gets the mark of a visitor (see useGuest in plan.ts).
const STUDENT = `try{["level","exam-date","vocab","path","lesen-best","drafts"].some(function(k){var v=localStorage.getItem("a2prep:"+k);return v&&v!=="{}"})?(document.documentElement.dataset.student="1"):localStorage.setItem("a2prep:guest","1")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${sign.variable} ${serif.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <script dangerouslySetInnerHTML={{ __html: STUDENT }} />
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
        <Dictionary />
        <Offline />
        <Sync />
      </body>
    </html>
  );
}
