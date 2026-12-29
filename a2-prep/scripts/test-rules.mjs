// Tests of the learning rules, answers and content. Run: npm test
process.env.NEXT_PUBLIC_EDITION = "full"; // test all words
import assert from "node:assert/strict";
import { join } from "node:path";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

const src = pathToFileURL(join(import.meta.dirname, "../src/")).href;
registerHooks({ resolve(s, c, n) {
  if (s.startsWith("@/")) s = src + s.slice(2);
  if (/^(\.|file:)/.test(s) && !/\.(m?ts|m?js|json)$/.test(s)) s += ".ts";
  return n(s, c);
} });
const S = await import(src + "lib/schedule.ts");
const V = await import(src + "data/vocab.ts");
const { ALL_WORDS, TOPIC_WORDS } = await import(src + "data/allWords.ts");
const { CORE, A1_ONLY } = await import(src + "data/core.generated.ts");
const A = await import(src + "lib/answer.ts");
const H = await import(src + "lib/hints.ts");
const { spreadGroups } = await import(src + "lib/mix.ts");
let n = 0;
const test = (name, f) => { f(); n++; console.log("ok ", name); };
const w = (id) => ALL_WORDS.find((x) => x.id === id);

test("warm-up never moves a word; two days make it known", () => {
  let e = S.applyAnswer(undefined, "a", true, "warmup", 1000, 1);
  assert.equal(S.applyAnswer(e, "a", false, "warmup", 1000, 5), e);
  e = S.applyAnswer(e, "a", true, "recall", 1000, 1);
  assert.equal(S.known(e), false);
  assert.equal(S.known(S.applyAnswer(e, "a", true, "recall", 1000, 2)), true);
});
test("quick check: comes back once in 4 days, not one of today's new words", () => {
  const e = S.applyAnswer(undefined, "a", true, "check", 1000, 10);
  assert.deepEqual([e.due, e.met, S.known(e)], [14, undefined, false]);
  assert.equal(S.known(S.applyAnswer(e, "a", true, "recall", 1000, 14)), true);
});
test("after slot 5 a word waits 30 days, but never past the exam", () => {
  const e = S.applyAnswer({ box: 5, due: 10, days: 5, on: 0 }, "a", true, "recall", 1000, 10);
  assert.equal(e.due, 40);
  const d = S.dueDay(e, "a", 30, 11);
  assert.ok(d >= 24 && d < 30);
});
test("36 days at 20 a day: every word met returns in the final week", () => {
  const p = {}, last = {}; let k = 0, seed = 7;
  const lucky = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) < 0.85;
  for (let d = 0; d < 36; d++) {
    for (const id in p) if (S.dueDay(p[id], id, 36, d) <= d) { p[id] = S.applyAnswer(p[id], id, lucky(), "recall", 36, d); last[id] = d; }
    for (let i = S.newLeftToday(20, 36 - d, 0); i > 0; i--) { const id = "w" + k++; p[id] = S.applyAnswer(undefined, id, false, "recall", 36, d); last[id] = d; }
  }
  assert.equal(k, 600);
  assert.ok(Object.values(last).every((d) => d >= 30));
});
test("catch-up: 60 a day after a break, never in the final week, normal days untouched", () => {
  assert.deepEqual(S.reviewPlan(200, 0, 40), { behind: true, left: 60 });
  assert.deepEqual(S.reviewPlan(140, 60, 40), { behind: true, left: 0 });
  assert.deepEqual(S.reviewPlan(50, 0, 40), { behind: false, left: 50 });
  assert.deepEqual(S.reviewPlan(200, 0, 4), { behind: false, left: 200 });
});
test("a wrong article counts for the meaning, but is marked", () => {
  const v = A.checkGerman("die Tisch", w("home-tisch-der"));
  assert.deepEqual([v.counts, v.art], [true, false]);
  assert.equal(A.checkGerman("Tisch", w("home-tisch-der")).art, false);
  assert.equal(A.checkGerman("der Tisch", w("home-tisch-der")).art, true);
  assert.equal(A.checkGerman("der Stuhl", w("home-tisch-der")).counts, false);
});
test("every word accepts its own answer, form and sentence gap", () => {
  for (const x of ALL_WORDS) assert.equal(A.checkGerman(V.label(x), x).counts, true, x.id);
  for (const x of ALL_WORDS) if (A.otherForm(x)) assert.equal(A.checkForm(A.otherForm(x), x).state, "right", x.id);
  for (const [id, c] of Object.entries(CORE)) {
    const want = c[1].split("*").filter((_, i) => i % 2).join(" ");
    assert.equal(A.checkGap(want, want, w(id)).state, "right", id);
    assert.equal(A.checkGap("xyz", want, w(id)).counts, false, id);
  }
});
test("forms: missing hat, wrong ist, singular instead of plural", () => {
  assert.equal(A.checkForm("gewohnt", w("person-wohnen")).counts, true);
  assert.equal(A.checkForm("ist gewohnt", w("person-wohnen")).counts, false);
  assert.equal(A.checkForm("Häuser", w("home-haus-das")).state, "right");
  assert.equal(A.checkForm("Haus", w("home-haus-das")).counts, false);
});
test("article reasons are true for every word they are shown on", () => {
  let some = 0;
  for (const x of TOPIC_WORDS) {
    const r = H.articleReason(x);
    if (!r) continue;
    some++;
    assert.ok(r.endsWith(`are ${x.art}`) || r.includes(`: ${x.art} `), `${x.id}: ${r}`);
  }
  assert.ok(some > 80);
  assert.equal(H.articleReason(w("shopping-preis-der")), null);
});
test("core words come first in every topic, and no lesson loses a word", () => {
  for (const t of V.TOPICS) {
    const flags = t.words.map((x) => (x.id in CORE ? 1 : 0));
    assert.deepEqual(flags, [...flags].sort((a, b) => b - a));
    for (const l of V.lessons(t.words)) assert.equal(spreadGroups(l).flat().length, l.length);
  }
});
console.log(`${n} tests passed`);
{
  const { STAGES } = await import(src + "data/course.ts");
  const { STAGE_WORDS, PATH_WORDS } = await import(src + "data/path.ts");
  const { TEILE } = await import(src + "data/lesen.ts");
  test("course: every core word is in exactly one stage, tasks are complete", () => {
    assert.equal(PATH_WORDS.length, Object.keys(CORE).length - A1_ONLY.size);
    assert.equal(PATH_WORDS.length, 838); // another number would move the lessons of students who are in the middle
    assert.equal(new Set(PATH_WORDS.map((x) => x.id)).size, PATH_WORDS.length);
    assert.equal(STAGES.length, 20);
    for (const l of STAGE_WORDS.flat()) assert.ok(l.length >= 9 && l.length <= 12, String(l.length));
    const sets = TEILE.flatMap((t) => t.sets.map((s) => `${t.slug}/${s.slug}`));
    assert.deepEqual(STAGES.flatMap((s) => s.read ?? []).sort(), sets.sort());
    for (const s of STAGES) {
      assert.equal(s.write.points.length, 3); assert.equal(s.speak.cards.length, 4);
      for (const x of s.grammar.q) { assert.equal(x.s.split("___").length, 2); assert.equal(new Set(x.o).size, x.o.length); }
      const n = s.write.sample.split(/\s+/).length;
      assert.ok(s.write.kind === "SMS" ? n >= 20 && n <= 45 : n >= 30 && n <= 60, `${s.title}: ${n} words`);
    }
  });
  console.log(`${n} tests with the course`);
}
{
  const { HOEREN, HOEREN_DIALOGUES } = await import(src + "data/hoeren.ts");
  const { HOEREN_A1 } = await import(src + "data/hoeren.a1.ts");
  const { LESSON_DIALOGUES } = await import(src + "data/lessons.ts");
  const { SAMPLES, CALENDAR, SPRECHEN_DIALOGUES } = await import(src + "data/sprechen.ts");
  const { evidence } = await import(src + "lib/evidence.ts");
  const { existsSync, readFileSync } = await import("node:fs");
  const recorded = JSON.parse(readFileSync(join(import.meta.dirname, "dialogue-index.json"), "utf8"));
  const icons = readFileSync(join(import.meta.dirname, "../src/components/Listen.tsx"), "utf8").match(/PICTURES[^{]*\{([^}]*)\}/)[1].split(/[\s,]+/);
  test("listening: four parts of five questions, every answer is possible and quoted from the recording", () => {
    assert.deepEqual(HOEREN.map((t) => t.plays), [2, 1, 1, 2]);
    for (const t of HOEREN) for (const s of t.sets) {
      assert.equal(s.questions.length, 5);
      for (const q of s.questions) {
        const keys = (s.pics ?? q.pics ?? q.options).map((o) => o.key), where = `${s.slug} ${q.id}`;
        assert.ok(keys.includes(q.answer), where);
        assert.equal(keys.length, t.number === 2 ? 9 : t.number === 4 ? 2 : 3, where);
        const track = s.tracks.find((x) => x.id === q.track);
        assert.ok(evidence(q.explain, track.lines.map((l) => l[1]).join("\n")).length, where);
      }
      if (s.pics) assert.equal(new Set([s.example.answer, ...s.questions.map((q) => q.answer)]).size, 6);
      for (const p of [...(s.pics ?? []), ...s.questions.flatMap((q) => q.pics ?? [])]) assert.ok(icons.includes(p.icon), p.icon);
    }
  });
  test("listening A1: 6, 4 and 5 questions, every answer is possible and quoted from the recording", () => {
    assert.deepEqual(HOEREN_A1.map((t) => t.sets.map((s) => `${t.plays}x${s.questions.length}`).join()), ["2x6,2x6", "1x4,1x4", "2x5,2x5"]);
    for (const t of HOEREN_A1) for (const s of t.sets) for (const q of s.questions) {
      assert.ok((q.pics ?? q.options).some((o) => o.key === q.answer), q.id);
      assert.ok(evidence(q.explain, s.tracks.find((x) => x.id === q.track).lines.map((l) => l[1]).join("\n")).length, `${s.slug} ${q.id}`);
      for (const p of q.pics ?? []) assert.ok(icons.includes(p.icon), p.icon);
    }
  });
  test("listening: every recording exists and says today's text", () => {
    const all = { ...HOEREN_DIALOGUES, ...SPRECHEN_DIALOGUES, ...LESSON_DIALOGUES };
    assert.deepEqual(Object.keys(recorded).sort(), Object.keys(all).sort());
    for (const key in all) {
      assert.deepEqual(recorded[key], all[key], `${key}: record it again with make-dialogues.py`);
      assert.ok(existsSync(join(import.meta.dirname, `../public/audio/${key}.mp3`)), key);
    }
  });
  test("speaking: a sample for every stage; in the calendar only one hour suits both", () => {
    assert.equal(SAMPLES.length, 20);
    const free = CALENDAR.slots.filter((s) => !s.mine);
    assert.deepEqual(free.filter((s) => !s.no).map((s) => s.hour), [17]);
    const hours = { zwölf: 12, vierzehn: 14, sechzehn: 16, neunzehn: 19 };
    for (const s of free) if (s.no) { const idea = hours[/um (\S+) Uhr[^.]*\?$/.exec(s.no)[1]]; assert.ok(CALENDAR.slots.find((x) => x.hour === idea).mine, s.no); }
  });
  console.log(`${n} tests with listening and speaking`);
}
{
  const { STAGES } = await import(src + "data/course.ts");
  const { checkWriting, isFormal } = await import(src + "lib/writing.ts");
  const bad = (text, task) => checkWriting(text, task).filter((h) => !h.ok).map((h) => h.id);
  test("writing: the checklist accepts every sample and finds what is missing", () => {
    for (const s of STAGES) assert.deepEqual(bad(s.write.sample, s.write), [], `${s.title}: ${JSON.stringify(checkWriting(s.write.sample, s.write))}`);
    const sms = STAGES[0].write, mail = STAGES[3].write;
    assert.deepEqual([isFormal(sms.sample), isFormal(mail.sample)], [false, true]);
    assert.deepEqual(bad("Ich komme heute später.", sms), ["length", "greeting", "closing"]);
    assert.deepEqual(bad(sms.sample.replace("Wollen wir", "Können Sie bitte und wollen Sie"), sms), ["register"]);
    assert.deepEqual(bad(mail.sample.replace("Ich habe am", "Hast du am"), mail), ["register"]);
    assert.deepEqual(bad(sms.sample + ". Sie kommt auch. Bis bald, Anil", sms), []); // Sie = she
  });
  console.log(`${n} tests with writing`);
}
{
  const X = await import(src + "lib/exam.ts");
  const { FORM_2 } = await import(src + "data/a1.set2.ts");
  const keysOf = (x) => [...x.lesen.flatMap((p) => p.set.questions.map((q) => [X.lKey(p.number, q), q.answer])), ...x.hoeren.flatMap((p) => p.set.questions.map((q) => [X.hKey(q), q.answer]))];
  const playsOf = (x) => x.hoeren.map((p) => x.cues.filter((c) => c.play && c.teil === p.number).length);
  const long = "wort ".repeat(40);
  test("practice exam A2: 40 different questions, every recording as often as in the exam, points as in the exam", () => {
    const x = X.EXAMS.a2, keys = keysOf(x), all = Object.fromEntries(keys);
    assert.equal(new Set(keys.map((k) => k[0])).size, 40);
    assert.deepEqual([X.lesenRight(x, all), X.hoerenRight(x, all), X.lesenRight(x, {})], [20, 20, 0]);
    assert.deepEqual(playsOf(x), [10, 1, 5, 2]);
    assert.ok(x.cues.every((c) => !!c.wait !== !!c.play));
    assert.deepEqual(x.letters.map((w) => w.kind), ["SMS", "E-Mail"]);
    const full = { "0-task": 5, "0-language": 5, "1-task": 5, "1-language": 5 };
    assert.equal(X.writingPoints(x, [long, long], full), 25);
    assert.equal(X.writingPoints(x, ["kurz", long], full), 12.5); // under half the words: nothing
    assert.equal(X.writingPoints(x, [long, long], { ...full, "0-task": 0 }), 12.5); // E in the task: nothing for the text
    assert.equal(X.writingPoints(x, [long, long], { "0-task": 5 }), null);
    assert.match(X.verdict(x, 25, 20), /^Passed/); assert.match(X.verdict(x, 25, 10), /10 points are missing/); assert.match(X.verdict(x, 10, null), /no longer possible/);
  });
  test("practice exam A1: 30 different questions, a form and a letter, 25 points for every part", () => {
    const x = X.EXAMS.a1, keys = keysOf(x), all = Object.fromEntries(keys), near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
    assert.equal(new Set(keys.map((k) => k[0])).size, 30);
    near(X.lesenRight(x, all) * x.point, 25); near(X.hoerenRight(x, all) * x.point, 25);
    assert.deepEqual(playsOf(x), [12, 4, 10]);
    assert.deepEqual([x.order[0], X.nextPart(x, "hoeren"), X.nextPart(x, "lesen"), X.nextPart(x, "schreiben")], ["hoeren", "lesen", "schreiben", "result"]);
    const form = Object.fromEntries(FORM_2.fields.filter((f) => f.ok).map((f) => [X.fKey(f.label), f.ok[0]]));
    const full = { "0-point0": 3, "0-point1": 3, "0-point2": 3, "0-form": 1 };
    near(X.writingPoints(x, [long], full, form), 25);
    near(X.writingPoints(x, [long], full, {}), 50 / 3); // no form
    near(X.writingPoints(x, [""], {}, form), 25 / 3); // no text
    near(X.writingPoints(x, [long], { "0-point0": 0, "0-point1": 0, "0-point2": 0, "0-form": 1 }, form), 25 / 3); // nothing about the task
    assert.equal(X.writingPoints(x, [long], { "0-point0": 3 }, form), null);
    assert.match(X.verdict(x, 50, 25), /even before speaking/); assert.match(X.verdict(x, 30, 10), /20 of 25 points from speaking/); assert.match(X.verdict(x, 20, 10), /Not enough yet/);
  });
  console.log(`${n} tests with the practice exam`);
}
{
  const { readiness } = await import(src + "lib/ready.ts");
  test("ready for the exam: results are measured, tasks are only counted", () => {
    const level = (best, done) => readiness(best, done, "a2").map((m) => m.level).join();
    assert.equal(level({}, {}), "new,new,new,new");
    const all = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [[`${i + 1}-write`, 1], [`${i + 1}-speak`, 1]]).flat());
    const best = { "hoeren/teil-1/unterwegs": 5, "hoeren/teil-2/urlaub-zu-hause": 4, "teil-1/momos-in-berlin": 5 };
    assert.equal(level(best, all), "practise,good,practise,practise"); // one of eight reading sets is not enough
    assert.equal(readiness(best, {}, "a2")[1].next, "/hoeren/teil-3/kurze-gespraeche");
    assert.equal(readiness({}, { "1-write": 1 }, "a2")[2].next, "/learn/2/write");
  });
}
{
  const { TASKS, taskOf } = await import(src + "lib/homework.ts");
  const { reminderFile } = await import(src + "lib/reminder.ts");
  test("homework: every task has its own key and the form the server accepts", () => {
    const all = TASKS.flatMap((g) => g.tasks);
    assert.equal(new Set(all.map((t) => t.k + t.i)).size, all.length);
    for (const t of all) { assert.match(`${t.k}|${t.i}`, /^(p\|\d{1,3}-(grammar|write|speak)|l\|[a-z0-9-]+(\/[a-z0-9-]+){1,2})$/); assert.equal(taskOf(t.k, t.i), t); }
  });
  test("reminder: every day at the chosen time, until the day before the exam", () => {
    const f = reminderFile("07:30", new Date(2026, 11, 27, 22), "2027-01-31", "https://example.com");
    assert.match(f, /DTSTART:20261227T073000\r\n/);
    assert.match(f, /RRULE:FREQ=DAILY;UNTIL=20270130T235959\r\n/);
    assert.ok(f.split("\r\n").every((l) => l.length <= 75));
    assert.ok(!reminderFile("07:30", new Date(2027, 5, 1), "2027-01-31", "x").includes("UNTIL")); // exam is over
  });
  const { STAGES } = await import(src + "data/course.ts");
  const { GRAMMAR_NE } = await import(src + "data/grammar.ne.ts");
  test("every grammar text has a Nepali one with the same German words", () => {
    assert.equal(GRAMMAR_NE.length, STAGES.length);
    const german = " ihr aufstehen wohin den möchte haben fahren mit sollen weil dass als einen mich nach wenn ob mir deshalb".split(" ");
    STAGES.forEach((s, i) => { assert.ok(s.grammar.text.includes(german[i]) && GRAMMAR_NE[i].includes(german[i]), s.grammar.title); assert.match(GRAMMAR_NE[i], /[\u0900-\u097F]/); });
  });
}
{
  const L = await import(src + "data/levels.ts");
  const { A1_STAGES } = await import(src + "data/a1.ts");
  const { FORMS, TEILE_A1, formRight } = await import(src + "data/lesen.a1.ts");
  const { LETTER } = await import(src + "data/a1.set2.ts");
  const P = await import(src + "data/path.ts");
  const { passageText } = await import(src + "lib/passage.ts");
  const { evidence } = await import(src + "lib/evidence.ts");
  const { checkWriting } = await import(src + "lib/writing.ts");
  const { readiness } = await import(src + "lib/ready.ts");
  test("levels: every stage has its own number, and the old A2 numbers stay", () => {
    assert.equal(new Set(L.ALL_STAGES.map((s) => s.n)).size, 32);
    assert.deepEqual([1, 20, 101, 112].map(L.stageName), ["A2, stage 1", "A2, stage 20", "A1, stage 1", "A1, stage 12"]);
    assert.equal(L.getStage(1).title, "Getting to know people");
    assert.equal(L.getStage(113), undefined);
    for (const { n, stage } of L.ALL_STAGES) assert.equal(L.getStage(n), stage);
  });
  const { LESSONS } = await import(src + "data/lessons.ts");
  const { checkText } = await import(src + "lib/answer.ts");
  test("real lessons: one word list each, complete, every exercise can be solved", () => {
    const ne = (t) => assert.ok(t[0] && /[\u0900-\u097F]/.test(t[1]), String(t));
    for (const [n, lessons] of Object.entries(LESSONS)) {
      assert.equal(lessons.length, P.stageWords(Number(n)).length);
      for (const l of lessons) {
        [l.place, l.gist.ask, ...l.gist.o, l.rule.text, l.say.task, ...l.can, ...l.talk.map((x) => x.t), ...l.tasks.map((t) => t.why)].forEach(ne);
        for (const x of l.rule.ex) assert.equal(x.split("*").length % 2, 1, x);
        for (const t of l.tasks) {
          if (t.o) assert.equal(new Set(t.o.map(String)).size, t.o.length);
          if (t.k === "pick") assert.equal(t.de.split("___").length, 2, t.de);
          if (t.k === "hear") assert.ok(l.talk[t.line - 1], String(t.line));
          if (t.k === "order") assert.match(t.de, /[.?!]$/);
          if (t.k === "write") for (const a of t.a) assert.equal(checkText(a, t.a).state, "right");
        }
      }
    }
    assert.equal(checkText("ich heisse maya", ["Ich heiße Maya"]).counts, true);
    assert.equal(checkText("Ich heißt Maya", ["Ich heiße Maya"]).counts, false);
  });
  const S = await import(src + "lib/slips.ts");
  test("short test: after every third stage, one exercise from each lesson, never the same twice", () => {
    assert.deepEqual(S.quizStages(103), [101, 102, 103]);
    assert.deepEqual([102, 104, 3, 111].map(S.quizStages), [null, null, null, null]);
    for (const last of [103, 106, 109, 112]) for (let turn = 0; turn < 10; turn++) {
      const ids = S.quizTasks(last, turn);
      assert.equal(ids.length, 15); assert.equal(new Set(ids).size, 15);
      assert.ok(ids.every((id) => S.findTask(id)), ids.join());
      const kinds = ids.map((id) => S.findTask(id).task.k);
      for (const k of ["hear", "pick", "order", "write"]) assert.ok(kinds.includes(k), `${last} ${turn}: ${k}`);
    }
    assert.notDeepEqual(S.quizTasks(103, 0), S.quizTasks(103, 1));
  });
  test("A1 course: known words, each taught once, every word that only A1 has is taught", () => {
    const words = P.levelWords("a1");
    assert.ok(words.every(Boolean));
    assert.equal(new Set(words).size, words.length);
    P.A1_STAGE_WORDS.forEach((s, i) => s.forEach((l) => { const [min, max] = LESSONS[101 + i] ? [6, 8] : [10, 12]; assert.ok(l.length >= min && l.length <= max, `${i + 1}: ${l.length}`); }));
    for (const id of A1_ONLY) assert.ok(words.some((x) => x.id === id), id);
    for (const x of words) assert.ok(CORE[x.id], x.id);
  });
  test("A1 course: tasks are complete, and the checklist accepts every sample", () => {
    for (const s of A1_STAGES) {
      assert.equal(s.write.points.length, 3); assert.equal(s.speak.cards.length, 4); assert.match(s.ne, /[\u0900-\u097F]/);
      for (const x of s.grammar.q) { assert.equal(x.s.split("___").length, 2); assert.equal(new Set(x.o).size, x.o.length); }
      const bad = checkWriting(s.write.sample, s.write).filter((h) => !h.ok);
      assert.deepEqual(bad, [], s.title);
    }
  });
  test("A1 reading: three parts of five, every reason is quoted from the text", () => {
    assert.deepEqual(TEILE_A1.map((t) => t.sets.map((s) => s.questions.length).join()), ["5,5", "5,5", "5,5"]);
    for (const t of TEILE_A1) for (const s of t.sets) for (const x of s.questions) {
      assert.ok(x.options.some((o) => o.key === x.answer), x.prompt);
      assert.ok(evidence(x.explain, passageText(s.passage)).length, `${s.slug} ${x.id}`);
    }
    assert.deepEqual(checkWriting(LETTER.sample, LETTER).filter((h) => !h.ok), []);
    for (const f of FORMS) for (const x of f.fields.filter((v) => v.ok)) assert.ok(formRight(x.ok, x.ok[0]));
    for (const f of FORMS) assert.equal(f.fields.filter((x) => x.ok).length, 5);
    assert.ok(formRight(["am Abend"], " Am  abend. ") && !formRight(["Rita"], "Rito") && !formRight(["Rita"], ""));
  });
  test("A1 is measured on its own", () => {
    const best = { "a1-teil-1/neu-in-hamburg": 5, "a1-teil-2/wo-finden-sie-das": 5, "a1-teil-3/schilder": 4, "teil-1/momos-in-berlin": 1 };
    assert.equal(readiness(best, { "101-write": 1 }, "a1").map((m) => m.level).join(), "good,new,practise,new");
    assert.equal(readiness(best, { "101-write": 1 }, "a1")[2].next, "/learn/102/write");
    assert.equal(readiness(best, { "101-write": 1 }, "a2")[2].level, "new");
  });
  {
    const D = await import(src + "lib/dict.ts"), { readFileSync, existsSync } = await import("node:fs");
    const real = globalThis.fetch, dir = join(import.meta.dirname, "../public");
    globalThis.fetch = async (p) => (existsSync(dir + p) ? new Response(readFileSync(dir + p)) : new Response("", { status: 404 }));
    const de = async (q) => (await D.search(q)).german.map((r) => r.word), en = async (q) => (await D.search(q)).english.map((r) => r.word);
    for (const [q, word] of Object.entries({ ging: "gehen", Häuser: "Haus", aufgestanden: "aufstehen", isst: "essen", besser: "gut", "der Tisch": "Tisch", "ich gehe": "gehen", schoen: "schön", strasse: "Straße", Nachname: "Nachname", die: "die", Sie: "Sie", Essen: "Essen", essen: "essen", "Fußball spielen": "Fußball spielen" })) assert.equal((await de(q))[0], word, q);
    for (const [q, word] of Object.entries({ table: "Tisch", "to go": "gehen", house: "Haus", bread: "Brot", doctor: "Arzt", cheap: "billig" })) assert.ok((await en(q)).slice(0, 3).includes(word), `${q}: ${await en(q)}`);
    assert.equal((await D.search("bread")).first, "english"); assert.equal((await D.search("Häuser")).first, "german");
    assert.deepEqual((await D.search("  ?! ")).german, []);
    const missing = [];
    for (const x of ALL_WORDS) { const q = x.word.replace(/\(.*?\)/g, "").trim(); if (D.norm(q) && !(await D.search(q)).german.length) missing.push(x.word); }
    assert.deepEqual(missing, []);
    const all = async (w, helper) => { const v = (await D.entries(w)).find((e) => e.v).v; return Object.fromEntries(D.tenses(w, v, helper).map((t) => [t.name, t.rows.map((r) => r[1])])); };
    const up = await all("aufstehen");
    assert.equal(up.Präsens[0], "stehe auf"); assert.equal(up.Perfekt[2], "ist aufgestanden"); assert.equal(up.Futur[0], "werde aufstehen"); assert.equal(up.Imperativ[2], "stehen Sie auf!");
    assert.equal((await all("sein")).Imperativ[2], "seien Sie!"); assert.equal((await all("kaufen")).Plusquamperfekt[3], "hatten gekauft");
    assert.ok(readFileSync(dir + "/dict/v1/LICENSE.txt", "utf8").includes("CC BY-SA 4.0"));
    globalThis.fetch = real;
    test("dictionary: every form finds its word, every course word is there, all tenses", () => {});
  }
  console.log(`${n} rule tests in all`);
}
