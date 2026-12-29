// Tests the built site in Chrome with a running test backend. Run: npm run test:browser -- http://localhost:3100
// It makes accounts and deletes them again.
import assert from "node:assert/strict";
import { availableParallelism } from "node:os";
import { chromium } from "playwright-core";

const site = process.argv[2] ?? "http://localhost:3000";
const run = Math.random().toString(36).slice(2, 7), PASSWORD = "Momo-Laden 77";
const chrome = await chromium.launch({ channel: "chrome", args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
let failed = 0;
// Not more tests at once than the computer has cores: on a small one, all together are too slow.
let free = Number(process.env.TESTS_AT_ONCE) || availableParallelism();
const waiting = [];
const test = async (name, f) => {
  if (free > 0) free--; else await new Promise((go) => waiting.push(go));
  const context = await chrome.newContext({ serviceWorkers: "block" });
  const p = await context.newPage();
  p.setDefaultTimeout(15_000);
  const broken = [];
  p.on("pageerror", (e) => broken.push(e.message));
  try { await f(p, context); assert.deepEqual(broken, []); console.log("ok ", name); } catch (e) { failed++; console.error("FAILED", name, "\n", e); if (process.env.GITHUB_ACTIONS) console.log(`::error title=${name}::${String(e.message).split("\n")[0]}`); }
  await context.close();
  const next = waiting.shift();
  if (next) next(); else free++;
};
const saved = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem("a2prep:" + k) ?? "null"), k);
const session = (p) => p.locator('div[role="dialog"][aria-modal="true"]');
const button = (p, name) => p.getByRole("button", { name, exact: true });
/** The server shows the A2 list first, then the page changes to the student's level: wait for the right number. */
const stages = (p, n) => p.waitForFunction((n) => document.querySelectorAll("main ol > li").length === n, n);
/** Someone who learned before the course needed an account. */
const before = (p) => p.addInitScript(() => { if (!localStorage.getItem("a2prep:level")) localStorage.setItem("a2prep:level", "a2"); });
const signUp = async (p, user, plan = false) => {
  await p.getByLabel("Username").fill(user + run);
  await p.getByLabel("Name for other students").fill("Test " + user);
  await p.getByLabel("Password").fill(PASSWORD);
  await p.getByRole("checkbox", { name: /I accept/ }).check();
  await button(p, "Create account").click();
  await button(p, "I saved it").click();
  await p.waitForURL(/\/welcome/);
  if (plan) return;
  await p.getByRole("link", { name: "Skip the questions" }).click();
  await p.waitForURL(site + "/");
};
const logIn = async (p, user) => {
  await p.goto(site + "/login");
  await p.getByLabel("Username").fill(user + run);
  await p.getByLabel("Password").fill(PASSWORD);
  await button(p, "Log in").click();
  await p.waitForURL(site + "/");
};
const deleteAccount = (p) => p.evaluate(async (password) => (await fetch("/api/me/delete", { method: "POST", headers: { "content-type": "application/json", "x-a2": "1" }, body: JSON.stringify({ password }) })).status, PASSWORD);

await Promise.all([
  test("the back button saves the answer on the screen", async (p) => {
    await p.goto(site + "/vocab/person");
    await p.getByRole("button", { name: /Write it/ }).click();
    await p.getByLabel("Your answer in German").fill("xxxx");
    await button(p, "Check").click();
    await p.locator("text=/Next|Continue/").first().waitFor();
    assert.equal(await saved(p, "vocab"), null);
    await p.goBack();
    await session(p).waitFor({ state: "detached" });
    assert.equal(Object.keys(await saved(p, "vocab")).length, 1);
    assert.equal(new URL(p.url()).pathname, "/vocab/person");
  }),
  test("a new account keeps the words of an expired login", async (p) => {
    await p.goto(site + "/join");
    await signUp(p, "pia");
    assert.equal(await deleteAccount(p), 200); // the account is gone, its words are still here
    await p.evaluate(() => { localStorage.setItem("a2prep:vocab", JSON.stringify({ "person-name": { box: 2, due: 30000, days: 1, t: Date.now() } })); localStorage.removeItem("a2prep:me"); });
    await p.goto(site + "/join");
    assert.ok(await p.getByRole("checkbox", { name: /Add the 1 words? learned/ }).isChecked());
    await signUp(p, "pib");
    assert.ok((await saved(p, "vocab"))["person-name"]);
    assert.equal(await deleteAccount(p), 200);
  }),
  test("a draft survives logging out; offline, clearing the device removes nothing", async (p, context) => {
    await p.goto(site + "/join");
    await signUp(p, "pic");
    await p.goto(site + "/learn/1/write");
    await p.getByLabel("Your text").fill("Hallo Lena, viele Grüße!");
    assert.equal((await saved(p, "drafts"))["1"].x, "Hallo Lena, viele Grüße!");
    await p.goto(site + "/account");
    await button(p, "Log out").click();
    await p.waitForURL(site + "/");
    assert.equal(await saved(p, "drafts"), null);
    await logIn(p, "pic");
    await p.goto(site + "/learn/1/write");
    await p.waitForFunction(() => document.querySelector("textarea")?.value === "Hallo Lena, viele Grüße!"); // the page first has to wake up
    p.on("dialog", (d) => void d.accept());
    await p.goto(site + "/settings");
    await context.setOffline(true);
    await button(p, "Clear this device").click();
    await p.getByText("Nothing was removed").waitFor();
    assert.ok(await saved(p, "me"));
    await context.setOffline(false);
    assert.equal(await deleteAccount(p), 200);
  }),
  test("after the exam no days are counted", async (p) => {
    await p.addInitScript(() => localStorage.setItem("a2prep:exam-date", "2020-01-01"));
    await p.goto(site + "/");
    await p.getByText("No exam date").waitFor();
    assert.equal(await p.getByText(/\d+ days? to (go|the exam)/).count(), 0);
  }),
  test("listening: the recording plays only as often as in the exam, then the text appears", async (p) => {
    await p.addInitScript(() => { const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { this.muted = true; this.playbackRate = 16; return play.call(this); }; });
    await p.goto(site + "/hoeren/teil-3/kurze-gespraeche");
    const first = p.locator("#q-11");
    await first.getByRole("button", { name: "Play" }).click();
    await first.getByText("No plays left").waitFor();
    assert.ok(await first.getByRole("button", { name: "Play" }).isDisabled());
    for (const [q, name] of [[11, "Kopfhörer"], [12, "zu Fuß"], [13, "Tür"], [14, "Bahnhof"], [15, "Arbeit"]]) await p.locator(`#q-${q}`).getByRole("button", { name }).click();
    assert.equal(await p.getByText("Dann nehme ich").count(), 0);
    await button(p, "Check").click();
    assert.match(await p.getByRole("status").innerText(), /4\s*\/ 5/);
    assert.equal(await first.locator("mark").innerText(), "Dann nehme ich die Kopfhörer hier");
    assert.equal((await saved(p, "lesen-best"))["hoeren/teil-3/kurze-gespraeche"], 4);
    assert.ok(await first.getByRole("button", { name: "Play" }).isEnabled());
  }),
  test("listening: a recording that fails is not counted", async (p) => {
    await p.route("**/audio/h/**", (r) => r.abort());
    await p.goto(site + "/hoeren/teil-2/urlaub-zu-hause");
    await p.getByRole("button", { name: "Play" }).click();
    await p.getByText("did not play").waitFor();
    assert.ok(await p.getByRole("button", { name: "Play" }).isEnabled());
  }),
  test("the practice exam runs from Lesen to the result, and a reload loses nothing", async (p) => {
    await p.addInitScript(() => { const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { this.muted = true; this.playbackRate = 16; return play.call(this); }; });
    await p.clock.install();
    p.on("dialog", (d) => void d.accept());
    await p.goto(site + "/exam/1");
    await button(p, "Start with Lesen").click();
    await p.getByRole("group", { name: "Question 1", exact: true }).getByRole("button").first().click();
    await p.reload();
    assert.equal(await p.getByRole("group", { name: "Question 1", exact: true }).getByRole("button").first().getAttribute("aria-pressed"), "true");
    await p.clock.fastForward("31:00"); // the time is over: it goes on by itself
    await button(p, "Start listening").click();
    await p.getByText("Teil 1: Read the question").waitFor();
    await p.getByRole("group", { name: "Question 1", exact: true }).getByRole("button").nth(1).click(); // right
    const writing = button(p, "Start writing");
    for (let i = 0; i < 400 && !(await writing.isVisible()); i++) { await p.clock.fastForward(1000 * 61); await p.waitForTimeout(150); }
    await writing.click();
    await p.getByLabel(/20 to 30 words/).fill("Hallo Nina, " + "wort ".repeat(20) + "Viele Grüße, Maya");
    await button(p, "Finish the exam").click();
    await p.getByText("0 points, because the text is too short").waitFor(); // the e-mail is empty
    await p.getByLabel("The task").selectOption("5");
    await p.getByLabel("The language").selectOption("3.5");
    await p.getByText(/\/ 75/).waitFor();
    assert.match(await p.getByRole("status").innerText(), /10\.63 \/ 25/);
    assert.ok((await saved(p, "lesen-best"))["exam/1"] >= 1);
  }),
  test("the A1 practice exam: listening first, then a form and a letter, own points", async (p) => {
    await p.addInitScript(() => { localStorage.setItem("a2prep:level", "a1"); const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { this.muted = true; this.playbackRate = 16; return play.call(this); }; });
    await p.clock.install();
    p.on("dialog", (d) => void d.accept());
    await p.goto(site + "/exam");
    await p.getByRole("link", { name: "Open the practice exam" }).click();
    await button(p, "Start listening").click();
    await p.getByText("Teil 1: Read the question").waitFor();
    await p.getByRole("group", { name: "Question 1", exact: true }).getByRole("button").nth(2).click(); // right
    const reading = button(p, "Start with Lesen");
    for (let i = 0; i < 400 && !(await reading.isVisible()); i++) { await p.clock.fastForward(1000 * 61); await p.waitForTimeout(100); }
    await reading.click();
    await p.getByRole("group", { name: "Question 1", exact: true }).getByRole("button", { name: "Richtig" }).click(); // right
    await p.reload();
    assert.equal(await p.getByRole("group", { name: "Question 1", exact: true }).getByRole("button", { name: "Richtig" }).getAttribute("aria-pressed"), "true");
    await button(p, "Teil 3").first().click();
    await p.getByRole("group", { name: "Question 15", exact: true }).waitFor();
    await button(p, "Finish Lesen").click();
    await button(p, "Start writing").click();
    await p.getByLabel("Familienname").fill("Gurung");
    await p.getByLabel("Beruf").fill("Lehrer");
    await p.getByLabel(/25 to 35 words/).fill("Sehr geehrte Damen und Herren, ich komme im August.");
    await button(p, "Finish the exam").click();
    await p.getByText("Your form: 1 of 5 right").waitFor();
    for (const [label, v] of [["Say why you are writing", "3"], ["Ask for addresses", "0"], ["Ask what you can see", "0"], ["Greeting, goodbye", "0.5"]]) await p.getByLabel(label).selectOption(v);
    assert.match(await p.getByRole("status").innerText(), /10\.83\s*\/ 75[\s\S]*Not enough yet[\s\S]*7\.5 \/ 25/); // 2 answers, 1 field, 3.5 for the letter
    assert.equal((await saved(p, "lesen-best"))["exam/a1"], 3);
    assert.equal((await saved(p, "lesen-best"))["exam/1"], undefined);
  }),
  test("the writing checklist sees what is missing", async (p) => {
    await before(p);
    await p.goto(site + "/learn/4/write");
    await p.getByLabel("Your text").fill("Hallo, hast du die Wohnung noch?");
    const list = p.getByRole("group", { name: "Checklist" });
    await list.getByText("Only 6 words").waitFor();
    await list.getByText("Use Sie for this person").waitFor();
    await p.getByLabel("Say why you are writing").check();
    await list.getByText("2 of 3 points not ticked yet").waitFor();
  }),
  test("speaking: record, listen back, compare; nothing is sent", async (p, context) => {
    await context.grantPermissions(["microphone"]);
    const sent = [];
    p.on("request", (r) => { if (r.method() === "POST") sent.push(r.url()); });
    await before(p);
    await p.goto(site + "/learn/1/speak");
    await button(p, "Record yourself").click();
    await p.waitForTimeout(1200);
    await button(p, "Stop recording").click();
    assert.match(await p.getByLabel("Your recording").getAttribute("src"), /^blob:/);
    await button(p, "Compare with a sample").click();
    await p.getByText("Ich arbeite in einem Hotel.").waitFor();
    assert.deepEqual(sent, []);
  }),
  test("speaking Teil 3: refuse, propose and agree with Jonas", async (p) => {
    await p.goto(site + "/sprechen/teil-3");
    const hour = (h) => p.getByRole("button", { name: new RegExp("^" + h + ":00") });
    await hour(9).click();
    await p.getByText("At 9:00 you have a plan").waitFor();
    await hour(11).click();
    await button(p, "I said it").click();
    await p.getByText("da arbeite ich noch").waitFor();
    await button(p, "Yes").click();
    await p.getByText("Look again").waitFor();
    await button(p, "No").click();
    await button(p, "I said it").click();
    await hour(17).click();
    await button(p, "I said it").click();
    await button(p, "I said it").click();
    await p.getByText("You found a time together").waitFor();
  }),
  test("homework: the owner sets it, a student does it, the owner sees it", async (p, context) => {
    await p.goto(site + "/join");
    await signUp(p, "pit");
    const id = await p.evaluate(async () => (await (await fetch("/api/groups", { method: "POST", headers: { "content-type": "application/json", "x-a2": "1" }, body: JSON.stringify({ name: "Class test", about: "", open: false, goal: 500 }) })).json()).id);
    await p.goto(site + "/groups/view?id=" + id);
    await button(p, "Set homework").click();
    await p.locator("form select").selectOption("p|1-speak");
    await p.locator("form").getByRole("button", { name: "Set homework" }).click();
    await p.getByRole("link", { name: "A2 Speaking 1: Getting to know people" }).waitFor();
    const code = await p.locator(".font-mono").innerText();
    const other = await context.browser().newContext({ serviceWorkers: "block" }), q = await other.newPage();
    await q.goto(site + "/join");
    await signUp(q, "pim");
    await q.evaluate((code) => fetch("/api/groups/join", { method: "POST", headers: { "content-type": "application/json", "x-a2": "1" }, body: JSON.stringify({ code }) }), code);
    await q.goto(site + "/groups/view?id=" + id);
    await q.getByRole("link", { name: "A2 Speaking 1: Getting to know people" }).click();
    for (let i = 0; i < 4; i++) await button(q, "I said it").click();
    await q.goto(site + "/groups/view?id=" + id);
    await q.getByText("1 of 1 done").waitFor();
    await p.reload();
    await p.getByText("Who?").click();
    await p.getByText("Done: Test pim").waitFor();
    assert.equal(await deleteAccount(q), 200);
    await other.close();
    assert.equal(await deleteAccount(p), 200);
  }),
  test("a new student chooses A1, learns, switches, and gets A1 back on another device", async (p) => {
    await p.goto(site + "/");
    await p.getByRole("button", { name: /I am new to German/ }).waitFor();
    assert.equal(await p.locator('[aria-label="Level"] [aria-pressed="true"]').count(), 0);
    await p.getByRole("button", { name: /I am new to German/ }).click();
    await p.getByText("Stage 1: Hello!").waitFor();
    await p.getByText("No exam date").waitFor();
    await button(p, "Start lesson").click();
    await session(p).waitFor();
    await p.goto(site + "/learn");
    await stages(p, 12);
    await p.goto(site + "/learn/101/speak"); // a visitor is asked for an account here
    await p.getByRole("heading", { name: "Go on with a free account" }).waitFor();
    assert.equal(await button(p, "I said it").count(), 0);
    await p.evaluate(() => localStorage.removeItem("a2prep:guest")); // a student from before is not
    await p.reload();
    for (let i = 0; i < 4; i++) await button(p, "I said it").click();
    assert.ok((await saved(p, "path"))["101-speak"]);
    await p.getByRole("group", { name: "Level" }).getByRole("button", { name: "A2" }).first().click();
    await p.goto(site + "/learn");
    await stages(p, 20);
    await p.getByRole("group", { name: "Level" }).getByRole("button", { name: "A1" }).first().click();
    await p.goto(site + "/join");
    await signUp(p, "lea");
    await p.goto(site + "/account");
    await button(p, "Log out").click();
    await p.getByText("Where do you start?").waitFor();
    await logIn(p, "lea");
    await p.getByText("Stage 1: Hello!").waitFor();
    assert.equal(await p.evaluate(() => localStorage.getItem("a2prep:level")), "a1");
    assert.equal(await deleteAccount(p), 200);
  }),
  test("a real lesson: from the dialogue to \"Now you can\", and a mistake comes back in the next one", async (p) => {
    await p.addInitScript(() => { localStorage.setItem("a2prep:level", "a1"); const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { this.muted = true; this.playbackRate = 16; return play.call(this); }; });
    await p.goto(site + "/learn/101");
    await p.getByRole("button", { name: /Lesson 1: Hallo/ }).click();
    const s = session(p), on = (name) => s.getByRole("button", { name, exact: true });
    await on("Play the dialogue").click();
    await s.getByRole("button", { name: /They tell each other/ }).click();
    await on("Continue").click();
    const seen = new Set(), done = s.getByText("Now you can");
    let missed = 0;
    for (let i = 0; i < 80 && !(await done.isVisible()); i++) {
      const text = await s.innerText(), has = (name) => on(name).isVisible();
      if (text.includes("Fill the gap")) {
        seen.add("pick");
        if (/Wie\s/.test(text)) await on("heißt").click();
        else await on(missed++ ? "heiße" : "heißt").click();
      } else if (text.includes("Who is speaking?")) { seen.add("hear"); await on("Maya").click(); }
      else if (text.includes("What is a good answer?")) await on("Danke!").click();
      else if (text.includes("Put the words in order")) {
        seen.add("order");
        for (const w of ["Hallo,", "ich", "heiße", "Anil"]) await s.getByRole("group", { name: "Words" }).getByRole("button", { name: w, exact: true }).click();
        await on("Check").click();
      } else if (text.includes("Write it in German")) { seen.add("write"); await s.getByLabel("Your sentence").fill("ich heisse Maya"); await on("Check").click(); }
      else if (/\d of \d pairs/.test(text)) {
        const left = s.locator("ul").first().getByRole("button"), right = s.locator("ul").nth(1).getByRole("button");
        for (let d = 0; d < await left.count(); d++) for (let e = 0; e < await right.count() && await left.nth(d).getAttribute("aria-disabled") !== "true"; e++) {
          if (await right.nth(e).getAttribute("aria-disabled") === "true") continue;
          await left.nth(d).click(); await right.nth(e).click();
        }
      } else if (await has("Show meaning")) { await on("Show meaning").click(); await on("I knew it").click(); continue; }
      else if (await has("I said it")) { seen.add("say"); await on("I said it").click(); continue; }
      else if (await has("Got it")) { await on("Got it").click(); continue; }
      else if (await has("Try it")) { await on("Try it").click(); continue; }
      await on("Continue").click();
    }
    assert.deepEqual([...seen].sort(), ["hear", "order", "pick", "say", "write"]);
    assert.equal(missed, 2); // the wrong one came again
    assert.ok((await saved(p, "path"))["101-l1"]);
    assert.deepEqual(Object.keys(await saved(p, "slips")), ["101-0-1"]);
    await on("Lesson 2").click();
    await s.getByText("From an earlier lesson: fill the gap").waitFor();
    await on("heiße").click();
    await on("Continue").click();
    assert.deepEqual(await saved(p, "slips"), {});
    await on("Play the dialogue").waitFor();
  }),
  test("product page: a visitor answers Anil and starts; a student never sees it", async (p, context) => {
    await p.goto(site + "/");
    await p.getByRole("heading", { name: "Learn German, explained in Nepali" }).waitFor();
    assert.equal(await p.getByRole("navigation", { name: "Main" }).count(), 0);
    await button(p, "Gute Nacht!").click();
    await p.getByText("That means good night").waitFor();
    await button(p, "Ich heiße Maya.").click();
    await button(p, "Go on with lesson 1").click();
    await p.waitForURL(site + "/try/lesson");
    await button(p, "Start lesson 1").click();
    await button(session(p), "Play the dialogue").waitFor();
    const plain = await context.browser().newContext({ javaScriptEnabled: false }), q = await plain.newPage(); // like a search engine
    await q.goto(site + "/");
    assert.ok(await q.getByRole("heading", { name: "Learn German, explained in Nepali" }).isVisible());
    await plain.close();
    await p.route("**/_next/static/**/*.js", (r) => r.abort()); // the moment before the app wakes up
    await p.goto(site + "/");
    assert.equal(await p.locator(".landing").isVisible(), false);
    assert.equal((await p.goto(site + "/nothing-here")).status(), 404);
  }),
  test("a student from before the levels stays in A2 and keeps the exam date", async (p) => {
    await p.addInitScript(() => { if (!localStorage.getItem("a2prep:path")) localStorage.setItem("a2prep:path", JSON.stringify({ "1-write": 1 })); });
    await p.goto(site + "/");
    await p.getByText("Stage 1: Getting to know people").waitFor();
    assert.equal(await p.getByLabel("Exam date").inputValue(), "2027-01-31");
    await p.getByRole("group", { name: "Level" }).getByRole("button", { name: "A1" }).first().click();
    await p.getByText("Stage 1: Hello!").waitFor();
    assert.equal(await p.getByLabel("Exam date").inputValue(), "2027-01-31");
  }),
  test("A1 exam practice: signs, a form and announcements", async (p) => {
    await p.addInitScript(() => localStorage.setItem("a2prep:level", "a1"));
    await p.goto(site + "/lesen/a1-teil-3/schilder");
    for (const [q, a] of [[1, "Falsch"], [2, "Falsch"], [3, "Richtig"], [4, "Richtig"], [5, "Falsch"]]) await p.locator(`#q-${q}`).getByRole("button", { name: a }).click();
    await button(p, "Check").click();
    assert.match(await p.getByRole("status").innerText(), /4\s*\/ 5/);
    await p.goto(site + "/schreiben");
    await p.getByRole("link", { name: /A German course for Rita/ }).click();
    for (const [f, v] of [["Vorname", "rita"], ["Geburtsort", "Pokhara"], ["Postleitzahl", "20095"], ["Beruf", "Köchin"], ["Kurs (Vormittag oder Abend)", "Vormittag"]]) await p.getByLabel(f, { exact: true }).fill(v);
    await button(p, "Check").click();
    await p.getByText("4 of 5 right").waitFor();
    assert.equal((await saved(p, "lesen-best"))["a1-formular/deutschkurs"], 4);
    await p.goto(site + "/hoeren");
    await p.getByRole("link", { name: /Five messages/ }).waitFor();
    assert.equal(await p.getByRole("link", { name: /Shop, doctor and street|Supermarket, station|Five messages/ }).count(), 3);
    await p.goto(site + "/exam");
    await p.getByText("The exam Start Deutsch 1").waitFor();
  }),
  test("short test after stage 3: 15 exercises once each, a result by stage, the score stays", async (p) => {
    await p.addInitScript(() => { localStorage.setItem("a2prep:level", "a1"); if (!localStorage.getItem("a2prep:path")) localStorage.setItem("a2prep:path", '{"101-l1":1}'); HTMLMediaElement.prototype.play = () => Promise.resolve(); });
    await p.goto(site + "/learn/103");
    await p.getByRole("button", { name: /Short test: stages 1 to 3/ }).click();
    const s = session(p), on = (name) => s.getByRole("button", { name, exact: true });
    let right = 0;
    for (let i = 1; i <= 15; i++) {
      await s.getByText(`${i}/15`, { exact: true }).waitFor();
      const text = await s.innerText();
      if (text.includes("Put the words in order")) {
        const bank = s.getByRole("group", { name: "Words" }).getByRole("button");
        for (let k = 0; k < await bank.count(); k++) await bank.nth(k).click();
        await on("Check").click();
      } else if (text.includes("Write it in German")) { await s.getByLabel("Your sentence").fill("Banane"); await on("Check").click(); }
      else await s.locator("button[aria-disabled]").first().click();
      await on("Continue").waitFor();
      if (/^(Richtig|Fast richtig)/m.test(await s.innerText())) right++;
      await on("Continue").click();
    }
    await s.getByText(/You passed the short test|Not passed yet/).waitFor();
    assert.match((await s.innerText()).replace(/\s+/g, " "), new RegExp(`${right} ?/ 15`));
    const best = Math.round((right / 15) * 100);
    assert.equal((await saved(p, "lesen-best"))["quiz-103"], best);
    assert.equal(Object.keys(await saved(p, "slips")).length, 15 - right); // they come back in later lessons
    await on("Done").click();
    await p.getByText(`Your best result: ${best}%`).waitFor();
  }),
  test("from visitor to student: level check, lesson 1, account, five questions, plan, profile", async (p) => {
    await p.goto(site + "/try/level");
    for (let i = 0; i < 10; i++) {
      await p.getByRole("region", { name: "Try it" }).locator(".grid button").first().click();
      await p.getByRole("button", { name: /^(Continue|See the result)$/ }).click();
    }
    await p.getByRole("button", { name: /^Start A[12]$/ }).waitFor();
    // lesson 1 is finished: the next one asks for an account
    await p.evaluate(() => { localStorage.setItem("a2prep:level", "a1"); localStorage.setItem("a2prep:path", JSON.stringify({ "101-l1": Date.now() })); });
    await p.goto(site + "/");
    await button(p, "Go on with a free account").waitFor();
    await p.goto(site + "/learn/101");
    await p.getByRole("link", { name: /Lesson 2: .*Opens with a free account/ }).click();
    await p.waitForURL(/\/join\?next=\/learn\/101/);
    await signUp(p, "wel", true);
    await button(p, "Work in Germany").click();
    await p.getByRole("button", { name: /Nothing, or a few words/ }).click();
    await p.getByRole("button", { name: /Not yet/ }).click();
    await p.getByText("Question 4 of 5").waitFor();
    await p.goBack(); // the phone's back button is one question back
    await p.getByText("Question 3 of 5").waitFor();
    await p.getByRole("button", { name: /Not yet/ }).click();
    await p.getByRole("button", { name: /^10 minutes/ }).click();
    await button(p, "Sunday").click();
    await button(p, "Tuesday").click();
    await button(p, "See my plan").click();
    await p.getByText("Your goal: work in Germany").waitFor();
    await p.getByText("Monday, Wednesday, Thursday, Friday, Saturday, Sunday").waitFor();
    assert.deepEqual(await p.evaluate(() => ["goal", "minutes", "pace", "days", "level"].map((k) => localStorage.getItem("a2prep:" + k))), ["work", "10", "10", "134567", "a1"]);
    await p.getByRole("link", { name: "Start learning" }).click();
    await p.waitForURL(site + "/learn/101");
    await p.getByRole("button", { name: /Lesson 2: / }).waitFor(); // open now
    await p.goto(site + "/profile");
    await p.getByText("10 minutes a day, 6 days a week").waitFor();
    await p.getByText(/^1 day and 10 answers this week/).waitFor();
    assert.equal(await deleteAccount(p), 200);
  }),
  test("the article game counts, ends after a minute and keeps the best", async (p) => {
    await p.clock.install();
    await p.goto(site + "/try/artikel");
    await button(p, "Start the minute").click();
    await p.getByRole("group", { name: "Article" }).getByRole("button", { name: "die" }).click();
    await p.clock.runFor(2000);
    await p.getByRole("group", { name: "Article" }).getByRole("button", { name: "der" }).click();
    await p.clock.runFor(61_000);
    await button(p, "Play again").waitFor();
    assert.match(await p.getByRole("status").innerText(), /right in one minute/);
    assert.equal(await saved(p, "vocab"), null);
  }),
  test("words: look through without a grade, then a short lesson; grammar one question at a time", async (p) => {
    await p.goto(site + "/vocab/person");
    const deck = p.getByRole("region", { name: "Look through the words" });
    await deck.getByText("Mein Name ist Maya Gurung.").waitFor();
    await button(deck, "Hide meanings").click();
    assert.equal(await deck.getByText("Mein Name ist Maya Gurung.").count(), 0);
    await button(deck, "What does it mean? Tap to see").click();
    await deck.getByText("Mein Name ist Maya Gurung.").waitFor();
    for (let i = 0; i < 11; i++) await button(deck, "Next word").click();
    await deck.getByText("Word 12 of 12").waitFor();
    assert.equal(await saved(p, "vocab"), null); // looking is not learning
    await button(deck, "Check what you remember").click();
    await session(p).waitFor();
    await p.goBack();
    await button(p, "Learn 6 new words").click();
    await session(p).waitFor();
    await p.evaluate(() => { localStorage.setItem("a2prep:level", "a2"); localStorage.removeItem("a2prep:guest"); });
    await p.goto(site + "/learn/1/grammar");
    for (const right of ["fahre ich", "Kommst", "hören wir"]) {
      await button(p, right).click();
      await p.getByText("Richtig").waitFor();
      await p.getByRole("button", { name: /^(Continue|See the result)$/ }).click();
    }
    await p.getByText("3 / 3").waitFor();
    assert.ok((await saved(p, "path"))["1-grammar"]);
  }),
  test("dictionary: a form finds its word, tables, last words; not in a test; back closes only the dictionary", async (p) => {
    await before(p);
    await p.goto(site + "/vocab/person");
    await button(p, "Open the dictionary").click();
    const d = p.getByRole("dialog", { name: "Dictionary" });
    await d.getByLabel("German or English word").fill("ging");
    await d.getByRole("button", { name: /ging is a form of\s*gehen/ }).click();
    await d.getByText("In your course: gehen").waitFor();
    assert.equal(await d.locator("mark").first().innerText(), "ging");
    await d.getByText("ist gegangen", { exact: true }).waitFor();
    await d.getByLabel("German or English word").fill("table");
    await d.getByLabel("German or English word").press("Enter");
    await d.getByRole("row", { name: /Dativ dem Tisch/ }).waitFor();
    await button(d, "Clear").click();
    await button(d, "Tisch").waitFor(); // the last words
    await p.keyboard.press("Escape");
    assert.equal(await d.count(), 0);
    // in a lesson: Escape and the keys stay in the dictionary
    await p.getByRole("button", { name: /Write it/ }).click();
    await button(session(p), "Open the dictionary").click();
    await d.getByLabel("German or English word").fill("1");
    await p.keyboard.press("Escape");
    assert.equal(await d.count(), 0);
    await session(p).waitFor();
    await p.setViewportSize({ width: 390, height: 800 });
    await button(session(p), "Open the dictionary").click();
    await d.waitFor();
    await p.goBack();
    await d.waitFor({ state: "detached" });
    await p.getByLabel("Your answer in German").waitFor(); // the lesson is still there
    await p.goBack();
    await p.getByLabel("Your answer in German").waitFor({ state: "detached" }); // now the lesson closes
    assert.equal(p.url(), site + "/vocab/person");
    await p.goto(site + "/exam/a1");
    await p.locator("main h1, main h2").first().waitFor();
    await p.keyboard.press("Control+k");
    assert.equal(await d.count() + await button(p, "Open the dictionary").count(), 0);
  }),
  test("settings: a reminder file; Nepali menu and grammar", async (p) => {
    await p.goto(site + "/settings");
    const [file] = await Promise.all([p.waitForEvent("download"), button(p, "Add to my calendar").click()]);
    assert.equal(file.suggestedFilename(), "deutsch-lernen.ics");
    await button(p, "नेपाली").click();
    await p.getByRole("link", { name: "परीक्षा" }).waitFor();
    await p.evaluate(() => { localStorage.setItem("a2prep:level", "a2"); localStorage.removeItem("a2prep:guest"); });
    await p.goto(site + "/learn/1/grammar");
    await p.getByText("क्रिया सधैँ दोस्रो स्थानमा").waitFor();
    assert.equal(await p.getByText("In a normal sentence the verb").count(), 0);
  }),
]);
await chrome.close();
if (failed) process.exit(1);
console.log("all good");
