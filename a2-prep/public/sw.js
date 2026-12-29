// Lets the site open without internet.
// Pages: from the network when there is one (4 seconds at most), otherwise the saved copy.
// Build files and recordings never change under the same name, so the saved copy is used first.
const PAGES = "a2prep-pages";
const AUDIO = "a2prep-audio";
const DICT = "a2prep-dict";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

async function firstSaved(request, name) {
  const cache = await caches.open(name);
  const key = new URL(request.url).pathname;
  let res = await cache.match(key);
  if (!res) {
    // ask for the whole file, not a part of it, so it can be saved
    res = await fetch(key);
    if (res.status === 200) await cache.put(key, res.clone());
  }
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get("range") || "");
  if (!range || res.status !== 200) return res;
  // Safari plays sound only when it gets the part it asked for
  const all = await res.arrayBuffer();
  const start = Number(range[1]);
  const end = range[2] ? Math.min(Number(range[2]), all.byteLength - 1) : all.byteLength - 1;
  return new Response(all.slice(start, end + 1), {
    status: 206,
    headers: { "content-type": res.headers.get("content-type") || "audio/mpeg", "accept-ranges": "bytes", "content-range": `bytes ${start}-${end}/${all.byteLength}`, "content-length": String(end - start + 1) },
  });
}

async function page(request) {
  const cache = await caches.open(PAGES);
  const key = new URL(request.url).pathname;
  const saved = await cache.match(key);
  const stop = new AbortController();
  const timer = saved && setTimeout(() => stop.abort(), 4000);
  try {
    const res = await fetch(key, { signal: stop.signal });
    if (res.ok) await cache.put(key, res.clone());
    return res;
  } catch (err) {
    if (saved) return saved;
    const home = await cache.match("/");
    if (home) return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Not saved</title><body style="font:17px system-ui;margin:3rem 1.5rem"><h1 style="font-size:1.4rem">This page is not saved on your phone</h1><p>Open it once with internet, or save everything in Settings.</p><p><a href="/">Go to Today</a></p>', { headers: { "content-type": "text/html; charset=utf-8" } });
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (e.request.mode === "navigate") e.respondWith(page(e.request));
  else if (url.pathname.startsWith("/audio/") && url.pathname.endsWith(".mp3")) e.respondWith(firstSaved(e.request, AUDIO));
  else if (url.pathname.startsWith("/dict/")) e.respondWith(firstSaved(e.request, DICT));
  else if (url.pathname.startsWith("/_next/static/")) e.respondWith(firstSaved(e.request, PAGES));
});
