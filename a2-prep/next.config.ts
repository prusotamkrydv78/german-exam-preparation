import type { NextConfig } from "next";

// Two editions of the same app (see README):
//   normal: everything, for our own study
//   public: plain files in out/, only words with a Nepali meaning, without the class handout
const isPublic = process.env.NEXT_PUBLIC_EDITION === "public";

const nextConfig: NextConfig = {
  // every page is static, so the public edition can be exported as plain files
  ...(isPublic ? { output: "export" as const, distDir: "out" } : {}),
  // class pages are named page.class.tsx, so the public edition does not see them
  pageExtensions: isPublic ? ["tsx", "ts"] : ["class.tsx", "tsx", "ts"],
  turbopack: {
    resolveAlias: isPublic ? { "@/data/classWords": "./src/data/classWords.public.ts" } : {},
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
