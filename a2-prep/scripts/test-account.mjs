// Tests what login, logout, sync and the back button do to a student's work on a device. Run: npm test
// The browser and the backend are small stand-ins; ../a2-api/test-api.mjs tests the real backend.
import assert from "node:assert/strict";
import { join } from "node:path";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

const src = pathToFileURL(join(import.meta.dirname, "../src/")).href;
registerHooks({ resolve(s, c, n) {
  if (s.startsWith("@/")) s = src + s.slice(2);
  if (/^(\.|file:)/.test(s) && !/\.(m?ts|m?js|json)$/.test(s) && !c.parentURL?.includes("node_modules")) s += ".ts";
  return n(s, c);
} });

// localStorage: saved values are also its own keys, as in a browser
class Storage { getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; } setItem(k, v) { this[k] = String(v); } removeItem(k) { delete this[k]; } }
globalThis.localStorage = new Storage();
const win = new EventTarget();
win.history = { state: { page: 1 }, pushed: [], pushState(s) { this.pushed.push(s); } };
globalThis.window = win;
globalThis.location = { assign() {}, reload() {} };

// the account on the "server", merged like Sync.cs: the newer answer wins
let account = new Map(), online = true;
globalThis.fetch = async (url, init) => {
  if (!online) throw new TypeError("offline");
  if (url !== "/api/sync") return Response.json({ ok: true });
  for (const r of JSON.parse(init.body).items) if (r.t > (account.get(r.k + r.i)?.t ?? 0)) account.set(r.k + r.i, r);
  return Response.json({ now: Date.now(), items: [...account.values()], unread: false });
};

const { clearDevice, enter, leave } = await import(src + "lib/me.ts");
const { syncNow } = await import(src + "lib/sync.ts");
const { readDrafts, setDraft } = await import(src + "lib/drafts.ts");
const { grade, readProgress } = await import(src + "lib/vocabProgress.ts");
const { makeBackup, readBackup } = await import(src + "lib/backup.ts");
const { daysUntil } = await import(src + "lib/examDate.ts");
const { onBack } = await import(src + "lib/back.ts");

const me = (id) => ({ id, username: id, name: id, moderator: false });
const met = () => Object.keys(readProgress());
let n = 0;
const test = async (name, f) => {
  for (const k of Object.keys(localStorage)) localStorage.removeItem(k);
  account = new Map(); online = true;
  await f(); n++; console.log("ok ", name);
};
/** Ana's login has ended, but her words are still on the device. */
const expired = async () => { await enter(me("ana"), true); grade("haus", true, "recall"); localStorage.removeItem("a2prep:me"); };

await test("a new account after an expired login keeps the words, and gets all of them", async () => {
  await expired();
  account = new Map();
  await enter(me("new"), true);
  assert.deepEqual(met(), ["haus"]);
  assert.ok(account.has("vhaus"));
});
await test("another account can start clean", async () => {
  await expired();
  account = new Map();
  await enter(me("bob"), false);
  assert.deepEqual(met(), []);
  assert.equal(account.size, 0);
});
await test("the same student keeps what was learned while logged out", async () => {
  await expired();
  grade("baum", true, "recall");
  await enter(me("ana"), false);
  assert.deepEqual(met().sort(), ["baum", "haus"]);
  assert.ok(account.has("vbaum"));
});
await test("a writing draft survives logging out and in", async () => {
  await enter(me("ana"), true);
  setDraft(3, "Liebe Mia, ich komme später.");
  await leave();
  assert.equal(localStorage.getItem("a2prep:drafts"), null);
  await enter(me("ana"), false);
  assert.equal(readDrafts()[3].x, "Liebe Mia, ich komme später.");
});
await test("offline, logging out stops and nothing is removed", async () => {
  await enter(me("ana"), true);
  setDraft(3, "Hallo");
  online = false;
  await assert.rejects(leave());
  assert.equal(readDrafts()[3].x, "Hallo");
});
await test("the newer draft wins, also an emptied one", async () => {
  await enter(me("ana"), true);
  setDraft(1, "alt");
  await syncNow();
  account.set("d1", { k: "d", i: "1", d: "neu", t: Date.now() + 5 });
  await syncNow();
  assert.equal(readDrafts()[1].x, "neu");
  account.set("d1", { k: "d", i: "1", d: "", t: Date.now() + 9 });
  await syncNow();
  assert.equal(readDrafts()[1].x, "");
});
await test("a draft from an older version is kept and synced", async () => {
  await enter(me("ana"), true);
  localStorage.setItem("a2prep:drafts", JSON.stringify({ 2: "Hallo Lena" }));
  await syncNow();
  assert.equal(account.get("d2").d, "Hallo Lena");
  assert.equal(readDrafts()[2].x, "Hallo Lena");
});
await test("a backup brings drafts back", async () => {
  setDraft(4, "Grüße aus Pokhara");
  const code = await makeBackup();
  localStorage.removeItem("a2prep:drafts");
  (await readBackup(code)).restore();
  assert.equal(readDrafts()[4].x, "Grüße aus Pokhara");
});
await test("clearing the device: saved first, and offline nothing is removed", async () => {
  await expired();
  await enter(me("ana"), false);
  grade("baum", true, "recall");
  online = false;
  await assert.rejects(clearDevice());
  assert.ok(localStorage.getItem("a2prep:me"));
  assert.equal(met().length, 2);
  online = true;
  await clearDevice();
  assert.deepEqual(Object.keys(localStorage), []);
  assert.ok(account.has("vbaum"));
});
await test("without an account the device can be cleared offline", async () => {
  grade("haus", true, "recall");
  online = false;
  await clearDevice();
  assert.deepEqual(met(), []);
});
await test("days to the exam are calendar days and never negative", () => {
  const day = Date.UTC(2027, 0, 31) / 86_400_000;
  assert.deepEqual([day - 2, day - 1, day, day + 9].map((d) => daysUntil("2027-01-31", d)), [2, 1, 0, 0]);
});
await test("the back button asks the session first, and stays when told to", () => {
  let closed = 0, asked = 0, stay = true;
  const back = onBack({ current: () => { asked++; return !stay; } }, { current: 7 }, () => closed++);
  back({ state: { session: 7 } }); // the dictionary above the session was closed
  assert.deepEqual([asked, closed, win.history.pushed.length], [0, 0, 0]);
  back({ state: null });
  assert.deepEqual([asked, closed, win.history.pushed.length], [1, 0, 1]);
  stay = false;
  back({ state: { session: 3 } }); // an old session from before a reload
  assert.deepEqual([asked, closed, win.history.pushed.length], [2, 1, 1]);
});
console.log(`${n} account tests passed`);
