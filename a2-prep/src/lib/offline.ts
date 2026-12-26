"use client";

// Saving the site on the phone. public/sw.js answers from these two caches when there is no internet.
export const PAGES = "a2prep-pages";
export const AUDIO = "a2prep-audio";
export const canSave = () => process.env.NODE_ENV === "production" && "serviceWorker" in navigator && "caches" in window;

async function each<T>(list: T[], work: (x: T) => Promise<void>, at: (done: number) => void) {
  let i = 0, done = 0, failed = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (i < list.length) {
      try { await work(list[i++]); } catch { failed++; }
      at(++done);
    }
  }));
  if (failed) throw new Error(`${failed} files failed`);
}

/** Saves every page and the files it needs. */
export async function savePages(urls: string[], progress: (share: number) => void) {
  const cache = await caches.open(PAGES);
  const files = new Set<string>();
  await each(urls, async (url) => {
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) throw new Error(url);
    await cache.put(url, res.clone());
    for (const m of (await res.text()).matchAll(/\/_next\/static\/[^"'\\\s)]+/g)) files.add(m[0]);
  }, (n) => progress((n / urls.length) * 0.5));
  const list = [...files];
  await each(list, async (f) => {
    if (await cache.match(f)) return;
    const res = await fetch(f);
    if (!res.ok) throw new Error(f);
    await cache.put(f, res.clone());
    // fonts are named inside the style sheets
    if (/\.css(\?|$)/.test(f))
      for (const m of (await res.text()).matchAll(/url\(["']?([^"')]+\.woff2)/g)) await cache.add(new URL(m[1], new URL(f, location.href)).pathname);
  }, (n) => progress(0.5 + (n / list.length) * 0.5));
}

export async function saveAudio(ids: string[], progress: (share: number) => void) {
  const cache = await caches.open(AUDIO);
  const have = new Set((await cache.keys()).map((r) => new URL(r.url).pathname));
  const list = ids.map((id) => `/audio/${id}.mp3`).filter((u) => !have.has(u));
  await each(list, async (u) => cache.add(u), (n) => progress(n / list.length));
  progress(1);
}

export async function savedState() {
  if (!("caches" in window)) return { pages: 0, audio: 0 };
  const count = async (name: string) => ((await caches.has(name)) ? (await (await caches.open(name)).keys()).length : 0);
  return { pages: await count(PAGES), audio: await count(AUDIO) };
}
