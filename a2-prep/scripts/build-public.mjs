// Builds the public edition into out/: plain files for any static host.
// Then checks that nothing private is inside and says what still blocks a launch.
// Run: npm run build:public   (add REPORT_EMAIL=… to give mistake reports an address)
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = join(import.meta.dirname, "..");
const out = join(root, "out");
const run = (cmd, args, env = {}) => {
  const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit", env: { ...process.env, ...env } });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
run(process.execPath, ["--experimental-strip-types", "--no-warnings", "scripts/build-content.mjs"]);
run(process.execPath, ["node_modules/next/dist/bin/next", "build"], { NEXT_PUBLIC_EDITION: "public", NEXT_PUBLIC_REPORT_EMAIL: process.env.REPORT_EMAIL ?? "" });
if (!existsSync(join(out, "index.html"))) { console.error("No out/index.html was made"); process.exit(1); }

const load = (f) => import(pathToFileURL(join(root, f)).href);
const { CORE } = await load("src/data/core.generated.ts");
const { CLASS_TOPICS } = await load("src/data/classWords.ts");

// only recordings of core words
for (const kind of ["w", "s"]) {
  const dir = join(out, "audio", kind);
  if (existsSync(dir)) for (const f of readdirSync(dir)) if (!(f.replace(/\.mp3$/, "") in CORE)) rmSync(join(dir, f));
}
rmSync(join(out, "audio", "index.json"), { force: true });

// nothing from the class handout may be in any file
const files = readdirSync(out, { recursive: true }).map((f) => join(out, f)).filter((f) => statSync(f).isFile());
const titles = CLASS_TOPICS.map((t) => t.title);
const leaks = files.filter((f) => /class-k\d/.test(f) || (/\.(html|js|txt|json)$/.test(f) && ((s) => /class-k\d/.test(s) || titles.some((t) => s.includes(t)))(readFileSync(f, "utf8"))));
if (leaks.length) { console.error("STOP: class handout words found in\n" + leaks.join("\n")); process.exit(1); }

const checked = Object.values(CORE).filter((c) => c[2] === 3).length;
const total = Object.keys(CORE).length;
const sounds = files.filter((f) => f.endsWith(".mp3")).length;
console.log(`
out/ is ready: ${(files.reduce((n, f) => n + statSync(f).size, 0) / 1e6).toFixed(1)} MB, no class words inside.
Recordings: ${sounds} of ${total * 2}

Before you share it:
  ${checked === total ? "done" : "OPEN"}  words checked by people: ${checked} of ${total}
  ${process.env.REPORT_EMAIL ? "done" : "OPEN"}  an email address for mistake reports (REPORT_EMAIL)
  See md/launch/Public launch steps.md for the rest.
Look at it: npx serve out`);
