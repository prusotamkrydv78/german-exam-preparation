// Tests the running API with several students. Run: node test-api.mjs [address]
// Use it only on a test server: it makes accounts and deletes them again.
import assert from "node:assert/strict";
const base = (process.argv[2] ?? "http://localhost:5080") + "/api/";
const CODE = process.env.MODERATOR_CODE ?? "";
const run = Math.random().toString(36).slice(2, 7);
const student = () => {
  let cookie = "";
  return async (path, body, headers = {}) => {
    const r = await fetch(base + path, body === undefined ? { headers: { cookie } } : { method: "POST", headers: { "content-type": "application/json", "x-a2": "1", cookie, ...headers }, body: JSON.stringify(body) });
    const set = r.headers.get("set-cookie");
    if (set) { cookie = set.split(";")[0]; assert.match(set, /expires=Thu, 01 Jan 1970|httponly/i); }
    return { s: r.status, ...(await r.json().catch(() => ({}))) };
  };
};
const test = async (name, f) => { await f(); console.log("ok ", name); };
const [a, b, c, d, a2] = Array.from({ length: 5 }, student);
const P = "Momo-Laden 77";
const join = async (s, u) => { const r = await s("auth/signup", { username: u + run, name: u.toUpperCase() + " Test", password: P, accept: true }); assert.equal(r.s, 200, JSON.stringify(r)); return r; };
let A, B, gid, code, pid;

await test("sign up, bad input, wrong password", async () => {
  A = await join(a, "ana"); B = await join(b, "bob"); await join(c, "cat"); await join(d, "dan");
  assert.equal(A.recovery.length, 16);
  assert.equal((await student()("auth/signup", { username: "ANA" + run, name: "Xx", password: P, accept: true })).s, 409);
  assert.equal((await student()("auth/signup", { username: "x", name: "Xx", password: P, accept: true })).s, 400);
  assert.equal((await student()("auth/signup", { username: "eve" + run, name: "Xx", password: "12345678", accept: true })).s, 400);
  assert.equal((await student()("auth/login", { username: "ana" + run, password: "nope" })).s, 401);
  assert.equal((await a2("auth/login", { username: "Ana" + run, password: P })).s, 200);
  assert.equal((await a("me")).me.username, "ana" + run);
  assert.equal((await student()("me")).me, null);
});
await test("another website cannot act for a student", async () => assert.equal((await a("me", { name: "Hacked" }, { "x-a2": "0" })).s, 400));
await test("everything needs a login", async () => {
  for (const p of ["groups", "posts", "admin", "block"]) assert.equal((await student()(p)).s, 401);
  assert.equal((await student()("sync", {})).s, 401);
  assert.equal((await a("admin")).s, 403);
});
await test("two devices: the newer answer wins, the better score wins, ä is not a", async () => {
  const day = Math.floor((Date.now() + 20_700_000) / 86_400_000), t = Date.now() - 100_000;
  const v = (i, box, t) => ({ k: "v", i, d: { box, due: 20800, evil: "<x>" }, t });
  await a("sync", { since: 0, device: "d1", days: [{ d: day, n: 30 }], met: 2, known: 1, stage: 1, items: [v("x-drücken", 3, t), v("x-drucken", 1, t), { k: "l", i: "teil-1/x", d: 4, t }, { k: "s", i: "pace", d: "15", t }, { k: "s", i: "pace2", d: "15", t }, { k: "z", i: "a", d: 1, t }] });
  const r = await a2("sync", { since: 0, device: "d2", days: [{ d: day, n: 12 }], met: 2, known: 1, stage: 1, items: [v("x-drücken", 1, t - 5), v("x-drucken", 2, t + 5), { k: "l", i: "teil-1/x", d: 2, t: t + 9 }] });
  const get = (i) => r.items.find((x) => x.i === i);
  assert.equal(r.items.length, 4);
  assert.deepEqual(get("x-drücken").d, { box: 3, due: 20800 });
  assert.equal(get("x-drucken").d.box, 2);
  assert.equal(get("teil-1/x").d, 4);
  assert.equal((await b("sync", { since: 0, items: [] })).items.length, 0);
  await a("sync", { since: 0, items: [v("future", 1, Date.now() + 1e10)] });
  assert.ok((await a("sync", { since: 0 })).items.find((x) => x.i === "future").t < Date.now() + 70_000);
  const many = Array.from({ length: 1700 }, (_, i) => v("w" + i, 2, t));
  const at = Date.now(), [x, y] = await Promise.all([b("sync", { since: 0, items: many }), b("sync", { since: 0, items: many })]);
  assert.equal(x.s + y.s, 400, x.error ?? y.error); assert.equal(Math.max(x.items.length, y.items.length), 1700);
  console.log("     1,700 words twice at once:", Date.now() - at, "ms");
});
await test("group: join by code, chat, unread, week total, outsiders stay out", async () => {
  gid = (await a("groups", { name: "Kathmandu A2", about: "Evenings", open: false, goal: 500 })).id;
  code = (await a("groups/" + gid)).code;
  assert.equal((await student()("invite/" + code)).name, "Kathmandu A2");
  assert.equal((await b("groups/" + gid)).s, 404);
  assert.equal((await b(`groups/${gid}/messages`)).s, 404);
  assert.equal((await b("groups/join", { id: gid })).s, 404);
  assert.equal((await b("groups/join", { code: code.toLowerCase() })).id, gid);
  await c("groups/join", { code }); await d("groups/join", { code });
  await a(`groups/${gid}/messages`, { body: "Hallo <b>alle</b>" });
  assert.equal((await b("me")).unread, true);
  const m = (await b(`groups/${gid}/messages`)).messages;
  assert.equal(m[0].body, "Hallo <b>alle</b>");
  assert.equal((await b("me")).unread, false);
  assert.equal((await b(`messages/${m[0].id}/delete`, {})).s, 403);
  const g = await b("groups/" + gid);
  assert.equal(g.week, 42); assert.equal(g.members.length, 4); assert.equal(g.members[0].days, 1);
  assert.equal((await b("groups/" + gid, { name: "Mine now", goal: 200 })).s, 403);
});
await test("challenge is scored on the server, once", async () => {
  const words = Array.from({ length: 5 }, (_, i) => ({ w: "w" + i, o: ["w" + i, "p", "q", "r"] }));
  assert.equal((await b(`groups/${gid}/challenges`, { title: "Bad", words: [{ w: "a", o: ["b"] }] })).s, 400);
  const id = (await b(`groups/${gid}/challenges`, { title: "Food", words })).id;
  assert.equal((await a("challenges/" + id, { picks: ["w0", "w1", "p", "w3", "q"] })).score, 3);
  assert.equal((await a("challenges/" + id, { picks: ["w0", "w1", "w2", "w3", "w4"] })).s, 409);
  assert.equal((await b("challenges/" + id)).results[0].score, 3);
  assert.equal((await a("groups/" + gid)).challenges[0].mine, 3);
});
await test("community: writing, correction, helpful, block", async () => {
  pid = (await a("posts", { kind: "writing", title: "SMS", body: "Ich habe nach Pokhara gefahren.", stage: 3 })).id;
  assert.equal((await b(`posts/${pid}/replies`, { body: "", correction: "Ich habe nach Pokhara gefahren." })).s, 400);
  assert.equal((await b(`posts/${pid}/replies`, { body: "fahren takes sein", correction: "Ich bin nach Pokhara gefahren." })).s, 200);
  let r = (await a("posts/" + pid)).replies[0];
  assert.equal((await b(`replies/${r.id}/like`, { yes: true })).s, 400);
  await a(`replies/${r.id}/like`, { yes: true }); await a(`replies/${r.id}/like`, { yes: true });
  r = (await a("posts/" + pid)).replies[0]; assert.equal(r.likes, 1); assert.equal(r.liked, true);
  assert.equal((await b("posts?kind=writing")).posts.find((p) => p.id === pid).replies, 1);
  await a("block", { userId: B.me.id, on: true });
  assert.equal((await a("posts/" + pid)).replies.length, 0);
  assert.equal((await b(`posts/${pid}/replies`, { body: "again" })).s, 403);
  await a("block", { userId: B.me.id, on: false });
});
await test("three reports hide a post; a moderator decides", async () => {
  for (const s of [b, c, d]) assert.equal((await s("reports", { kind: "post", target: pid, reason: "Rude" })).s, 200);
  assert.equal((await b("posts/" + pid)).s, 404);
  assert.equal((await student()("reports", { kind: "word", target: "x-y", reason: "Sound" })).s, 200);
  assert.equal((await c("me/moderator", { code: "wrong wrong wrong" })).s, 400);
  if (!CODE) return console.log("     (moderator part skipped: set MODERATOR_CODE)");
  assert.equal((await c("me/moderator", { code: CODE })).me.moderator, true);
  const rep = (await c("admin")).reports.find((x) => x.target === pid);
  assert.ok(rep.text.includes("Pokhara"));
  await c("admin/" + rep.id, { action: "keep" });
  assert.equal((await b("posts/" + pid)).s, 200);
  await c("reports", { kind: "user", target: (await d("me")).me.id, reason: "Rude" });
  const ban = (await c("admin")).reports.find((x) => x.kind === "user");
  await c("admin/" + ban.id, { action: "ban" });
  assert.equal((await d("groups")).s, 401);
  assert.equal((await d("auth/login", { username: "dan" + run, password: P })).s, 403);
  for (const x of (await c("admin")).reports.filter((x) => x.kind === "word" && x.target === "x-y")) await c("admin/" + x.id, { action: "done" });
});
await test("recovery code gives a new password and logs other devices out", async () => {
  const s = student();
  assert.equal((await s("auth/recover", { username: "ana" + run, code: "AAAA", password: P })).s, 401);
  const r = await s("auth/recover", { username: "ana" + run, code: A.recovery.toLowerCase().replace(/(.{4})/g, "$1-"), password: "Neues Wort 9" });
  assert.equal(r.s, 200); assert.notEqual(r.recovery, A.recovery);
  assert.equal((await a("groups")).s, 401);
  assert.equal((await a("auth/login", { username: "ana" + run, password: "Neues Wort 9" })).s, 200);
});
await test("removed members stay out; deleting an account hands the group on", async () => {
  await a(`groups/${gid}/remove`, { userId: B.me.id });
  assert.equal((await b("groups/join", { code })).s, 403);
  assert.equal((await a("me/delete", { password: "wrong" })).s, 400);
  assert.equal((await a("me/delete", { password: "Neues Wort 9" })).s, 200);
  assert.equal((await a("groups")).s, 401);
  assert.equal((await c("groups/" + gid)).owner, true);
  assert.equal((await c("posts/" + pid)).s, 404);
  assert.equal((await b("me/delete", { password: P })).s, 200);
  assert.equal((await c("me/delete", { password: P })).s, 200);
});
await test("password guessing is stopped", async () => {
  const s = student(); let last;
  for (let i = 0; i < 11; i++) last = await s("auth/login", { username: "nobody" + run, password: "x" });
  assert.equal(last.s, 429);
});
console.log("all good");
