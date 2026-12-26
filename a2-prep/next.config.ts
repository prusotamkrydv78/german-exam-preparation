import type { NextConfig } from "next";

// Two editions of the same app (see README):
//   public (the default): only words with a Nepali meaning, without the class handout
//   full: everything, for our own study. Set NEXT_PUBLIC_EDITION=full in .env.local
const isPublic = process.env.NEXT_PUBLIC_EDITION !== "full";
// The ASP.NET backend in ../a2-api. The browser only talks to this site, which passes /api on.
const api = (process.env.API_URL || "http://localhost:5080").replace(/\/$/, "");

const nextConfig: NextConfig = {
  // class pages are named page.class.tsx, so the public edition does not see them
  pageExtensions: isPublic ? ["tsx", "ts"] : ["class.tsx", "class.ts", "tsx", "ts"],
  poweredByHeader: false,
  rewrites: async () => [{ source: "/api/:path*", destination: `${api}/api/:path*` }],
  headers: async () => [
    { source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "same-origin" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
    ] },
    { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
  ],
  turbopack: {
    resolveAlias: isPublic ? { "@/data/classWords": "./src/data/classWords.public.ts" } : {},
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
