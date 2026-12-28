// Tests the running API with several students. Run: node test-api.mjs [address]
// Use it only on a test server: it makes accounts and deletes them again.
import assert from "node:assert/strict";
const base = (process.argv[2] ?? "http://localhost:5080") + "/api/";
const CODE = process.env.MODERATOR_CODE ?? "";
const run = Math.random().toString(36).slice(2, 7);
const student = () => {
  const jar = {}; // like a browser: one value per cookie name
  return async (path, body, headers = {}) => {
    const cookie = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ");
    const r = await fetch(base + path, body === undefined ? { headers: { cookie, ...headers } } : { method: "POST", headers: { "content-type": "application/json", "x-a2": "1", cookie, ...headers }, body: JSON.stringify(body) });
    for (const set of r.headers.getSetCookie()) {
      assert.match(set, /expires=Thu, 01 Jan 1970|httponly/i);
      const [, k, v] = /^([^=]+)=([^;]*)/.exec(set);
      if (v) jar[k] = v; else delete jar[k];
    }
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
await test("writing drafts are kept, the newer one wins", async () => {
  const long = "ü\n".repeat(1500), t = Date.now() - 1000, draft = (i, d, t) => ({ k: "d", i, d, t });
  await a("sync", { since: 0, items: [draft("3", long, t), draft("21", "no such stage", t), draft("4", "x".repeat(3001), t), draft("5", 7, t), draft("6", "\ud83d", t)] });
  const read = async () => (await a2("sync", { since: 0 })).items.filter((x) => x.k === "d");
  assert.deepEqual((await read()).map((x) => [x.i, x.d]), [["3", long]]);
  await a2("sync", { since: 0, items: [draft("3", "older", t - 5)] });
  assert.equal((await read())[0].d, long);
  await a2("sync", { since: 0, items: [draft("3", "", t + 5)] });
  assert.equal((await read())[0].d, "");
});
await test("levels: setting, stage numbers, groups and posts of one level", async () => {
  const t = Date.now() - 50_000, put = (k, i, d) => ({ k, i, d, t });
  const r = await b("sync", { since: 0, stage: 103, items: [put("s", "level", "a1"), put("d", "101", "Hallo Paul"), put("d", "113", "x"), put("d", "21", "x"), put("p", "101-write", 1)] });
  assert.deepEqual(["level", "101", "101-write"].map((i) => r.items.find((x) => x.i === i)?.d), ["a1", "Hallo Paul", 1]);
  assert.ok(!r.items.some((x) => x.i === "113" || x.i === "21"));
  await b("sync", { since: 0, items: [{ k: "s", i: "level", d: "c9", t: Date.now() }] });
  assert.equal((await b("sync", { since: 0 })).items.find((x) => x.i === "level").d, "a1");
  const make = async (level) => (await b("groups", { name: "Level " + (level ?? "none"), open: true, goal: 500, level })).id;
  const one = await make("a1"), two = await make("a2"), any = await make("zz");
  const open = (await c("groups?level=a1")).open.filter((g) => [one, two, any].includes(g.id));
  assert.deepEqual(open.map((g) => g.level), ["a1", "", "a2"]);
  assert.equal((await b("groups/" + two, { name: "Level two", open: false, goal: 500, level: "a1" })).s, 200);
  assert.equal((await b("groups/" + two)).level, "a1");
  assert.equal((await b(`groups/${one}/homework`, { k: "p", i: "101-write" })).s, 200);
  assert.equal((await b("groups/" + one)).homework[0].mine, true);
  for (const g of [one, two, any]) await b(`groups/${g}/leave`, {});
  const ask = async (title, level, stage) => (await b("posts", { kind: "question", title, body: "", level, stage })).id;
  const ids = [await ask("Level one?", "a1", 101), await ask("Level two?", "a2", 55), await ask("Any level?")];
  const seen = async (q) => (await c("posts?kind=question" + q)).posts.filter((p) => ids.includes(p.id));
  assert.deepEqual((await seen("&level=a1")).map((p) => p.title).sort(), ["Any level?", "Level one?"]);
  assert.equal((await seen("")).length, 3);
  assert.deepEqual((await seen("")).map((p) => p.stage).sort(), [101, null, null]);
  for (const p of ids) await b(`posts/${p}/delete`, {});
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
await test("homework: only the owner sets it and sees who has done it", async () => {
  const tomorrow = Math.floor((Date.now() + 20_700_000) / 86_400_000) + 1, url = `groups/${gid}/homework`;
  const task = { k: "p", i: "3-write", due: tomorrow }, read = (s) => s("groups/" + gid).then((g) => g.homework);
  assert.equal((await b(url, task)).s, 403);
  assert.equal((await student()(url, task)).s, 401);
  for (const bad of [{ k: "v", i: "3-write" }, { k: "p", i: "3-<b>" }, { k: "p", i: "3-write|x" }, {}, { ...task, due: tomorrow - 50 }]) assert.equal((await a(url, bad)).s, 400, JSON.stringify(bad));
  assert.equal((await a(url, task)).s, 200);
  assert.equal((await a(url, task)).s, 409);
  assert.equal((await a(url, { k: "l", i: "hoeren/teil-1/unterwegs" })).s, 200);
  assert.deepEqual((await read(b)).map((h) => [h.i, h.mine, h.done, h.who]), [["3-write", false, 0, null], ["hoeren/teil-1/unterwegs", false, 0, null]]);
  await b("sync", { since: 0, items: [{ k: "p", i: "3-write", d: 1, t: Date.now() }] });
  assert.deepEqual((await read(a))[0].who, [B.me.id]);
  const [mine] = await read(b);
  assert.deepEqual([mine.mine, mine.done, mine.who], [true, 1, null]);
  assert.equal((await b(`homework/${mine.id}/delete`, {})).s, 403);
  assert.equal((await a(`homework/${mine.id}/delete`, {})).s, 200);
  assert.equal((await read(a)).length, 1); // the other one goes with the group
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
await test("a blocked student's message is not shown as new", async () => {
  await a("block", { userId: B.me.id, on: true });
  await b(`groups/${gid}/messages`, { body: "Are you there?" });
  assert.equal((await a("groups")).mine[0].unread, false);
  assert.equal((await c("groups")).mine[0].unread, true);
  await a("block", { userId: B.me.id, on: false });
  assert.equal((await a("groups")).mine[0].unread, true);
});
await test("the login cookie is only for https when the student uses https", async () => {
  const cookies = async (proto) => (await fetch(base + "auth/login", { method: "POST", headers: { "content-type": "application/json", "x-a2": "1", "x-forwarded-proto": proto }, body: JSON.stringify({ username: "ana" + run, password: P }) })).headers.getSetCookie();
  for (const [proto, secure] of [["https", true], ["https, http", true], ["http", false]]) {
    const set = await cookies(proto);
    assert.equal(set.length, 2);
    for (const x of set) assert.equal(/; secure/i.test(x), secure, `${proto}: ${x}`);
  }
});
await test("an invented address does not get around a limit", async () => {
  const s = student();
  const all = await Promise.all(Array.from({ length: 61 }, (_, i) => s("invite/ZZZZZZ", undefined, { "x-forwarded-for": `10.9.8.${i}, 203.0.113.77` })));
  assert.ok(all.some((x) => x.s === 429));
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
await test("what its author deleted stays deleted when a moderator finds nothing wrong", async () => {
  if (!CODE) return console.log("     (skipped: set MODERATOR_CODE)");
  const e = student(), f = student(), g = student();
  for (const [s, u] of [[e, "eva"], [f, "fay"], [g, "gus"]]) { await join(s, u); await s("groups/join", { code }); }
  const post = (await a("posts", { kind: "question", title: "My phone number", body: "" })).id;
  await a(`posts/${pid}/replies`, { body: "My address" });
  const reply = (await a("posts/" + pid)).replies.find((r) => r.body === "My address").id;
  await a(`groups/${gid}/messages`, { body: "My secret" });
  const messages = async () => (await e(`groups/${gid}/messages`)).messages;
  const message = (await messages()).find((m) => m.body === "My secret").id;
  const all = [["post", post, "posts"], ["reply", reply, "replies"], ["message", message, "messages"]];
  for (const [kind, id, path] of all) {
    for (const s of [e, f, g]) assert.equal((await s("reports", { kind, target: String(id), reason: "Rude" })).s, 200);
    assert.equal((await a(`${path}/${id}/delete`, {})).s, 200);
    const rep = (await c("admin")).reports.find((x) => x.kind === kind && x.target === String(id));
    assert.equal((await c("admin/" + rep.id, { action: "keep" })).s, 200);
  }
  assert.equal((await e("posts/" + post)).s, 404);
  assert.ok(!(await e("posts/" + pid)).replies.some((r) => r.id === reply));
  assert.ok(!(await messages()).some((m) => m.id === message));
  for (const s of [e, f, g]) assert.equal((await s("me/delete", { password: P })).s, 200);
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
await test("the plan is saved, and only the student sees the own days", async () => {
  const s = student(), o = student(), day = Math.floor((Date.now() + 20_700_000) / 86_400_000), put = (i, d) => ({ k: "s", i, d, t: Date.now() });
  await join(s, "pla"); await join(o, "plb");
  await s("sync", { since: 0, device: "d1", days: [{ d: day, n: 12 }], items: [put("goal", "work"), put("minutes", "10"), put("days", "1357"), put("pace", "5")] });
  await s("sync", { since: 0, device: "d2", days: [{ d: day, n: 5 }], items: [put("goal", "money"), put("minutes", "11"), put("days", "71")].map((x) => ({ ...x, t: x.t + 5000 })) });
  const got = (await s("sync", { since: 0 })).items;
  assert.deepEqual(["goal", "minutes", "days", "pace"].map((i) => got.find((x) => x.i === i)?.d), ["work", "10", "1357", "5"]);
  assert.deepEqual((await s("me/days")).days, [{ d: day, n: 17 }]);
  assert.deepEqual((await o("me/days")).days, []);
  assert.equal((await student()("me/days")).s, 401);
  for (const x of [s, o]) assert.equal((await x("me/delete", { password: P })).s, 200);
});
await test("password guessing is stopped", async () => {
  const s = student(); let last;
  for (let i = 0; i < 11; i++) last = await s("auth/login", { username: "nobody" + run, password: "x" });
  assert.equal(last.s, 429);
});
await test("strangers can't lock a student out", async () => {
  const s = student(), name = "zoe" + run, from = (i) => ({ "x-forwarded-for": `198.51.100.${i}` });
  const Z = await join(s, "zoe");
  await s("auth/logout", {});
  const stranger = student();
  const tries = await Promise.all(Array.from({ length: 61 }, (_, i) => stranger("auth/login", { username: name, password: "x" }, from(i))));
  assert.ok(tries.some((x) => x.s === 429));
  assert.equal((await student()("auth/login", { username: name, password: P }, from(200))).s, 429);
  assert.equal((await s("auth/login", { username: name, password: P })).s, 200); // her own phone
  // someone else's phone gets no special treatment
  assert.equal((await c("auth/signup", { username: "yan" + run, name: "Yan", password: P, accept: true })).s, 200);
  assert.equal((await c("auth/login", { username: name, password: P }, from(201))).s, 429);
  // on a new phone the recovery code still works, even after many wrong ones
  let last; for (let i = 0; i < 11; i++) last = await stranger("auth/recover", { username: name, code: "A".repeat(16), password: P });
  assert.equal(last.s, 429);
  const fresh = student();
  assert.equal((await fresh("auth/recover", { username: name, code: Z.recovery, password: "Neues Wort 9" })).s, 200);
  // guessing on a known device is limited too
  await fresh("auth/logout", {});
  for (let i = 0; i < 11; i++) last = await fresh("auth/login", { username: name, password: "x" });
  assert.equal(last.s, 429);
  await student()("auth/recover", { username: name, code: "A".repeat(16), password: P });
  assert.equal((await c("me/delete", { password: P })).s, 200);
});
console.log("all good");
