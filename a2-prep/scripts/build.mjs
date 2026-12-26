// Builds the site, then makes sure nothing from the class handout is in the public edition.
// Run: npm run build   (or npm run build:public to ignore .env.local)
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = join(import.meta.dirname, "..");
if (process.argv.includes("--public")) process.env.NEXT_PUBLIC_EDITION = "public";
const local = existsSync(join(root, ".env.local")) ? readFileSync(join(root, ".env.local"), "utf8") : "";
const full = (process.env.NEXT_PUBLIC_EDITION ?? /^NEXT_PUBLIC_EDITION=(\w+)/m.exec(local)?.[1]) === "full";

const r = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], { cwd: root, stdio: "inherit", env: process.env });
if (r.status !== 0) process.exit(r.status ?? 1);
if (full) { console.log("\nThis is the FULL edition with the class handout. Do not host it."); process.exit(0); }

const { CLASS_TOPICS } = await import(pathToFileURL(join(root, "src/data/classWords.ts")).href);
const secret = [/class-k\d/, ...CLASS_TOPICS.map((t) => t.title)];
const leaks = [".next/static", ".next/server", "public"].flatMap((d) => readdirSync(join(root, d), { recursive: true }).map((f) => join(root, d, f))).filter((f) => statSync(f).isFile())
  .filter((f) => /class-k\d/.test(f) || (/\.(html|js|txt|json|rsc)$/.test(f) && ((s) => secret.some((x) => (typeof x === "string" ? s.includes(x) : x.test(s))))(readFileSync(f, "utf8"))));
if (leaks.length) { console.error("STOP: class handout words found in\n" + leaks.slice(0, 20).join("\n")); process.exit(1); }
console.log("\nPublic edition: no class words inside.");
