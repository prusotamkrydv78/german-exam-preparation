/* A2 Prep Nepal: single-page app, no build step, progress saved in localStorage. */

// ---------- storage ----------
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("a2p:" + k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem("a2p:" + k, JSON.stringify(v)); }
};

// ---------- helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const DAY = 864e5;
const today = () => Math.floor(Date.now() / DAY);

// ---------- speech ----------
let deVoice = null;
function loadVoice() { deVoice = speechSynthesis.getVoices().find(v => v.lang?.startsWith("de")) || null; }
if ("speechSynthesis" in window) { loadVoice(); speechSynthesis.onvoiceschanged = loadVoice; }
function speak(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\(.*?\)|…/g, ""));
  u.lang = "de-DE"; u.rate = 0.85; if (deVoice) u.voice = deVoice;
  speechSynthesis.speak(u);
}
document.addEventListener("click", e => { const b = e.target.closest("[data-say]"); if (b) { e.stopPropagation(); speak(b.dataset.say); } });
const sayBtn = t => `<button class="say" data-say="${esc(t)}" aria-label="Listen">🔊</button>`;

// ---------- vocab progress (Leitner boxes) ----------
// box 0 = new, 1..5 = learned; next review after 1,2,4,8,16 days
const INTERVALS = [0, 1, 2, 4, 8, 16];
const prog = () => store.get("vocab", {});
function grade(id, known) {
  const p = prog(); const cur = p[id] || { box: 0 };
  const box = known ? Math.min(cur.box + 1, 5) : 1;
  p[id] = { box, due: today() + INTERVALS[box] };
  store.set("vocab", p); bumpStreak();
}
const allWords = () => VOCAB.flatMap(t => t.words);
const dueWords = () => { const p = prog(), t = today(); return allWords().filter(w => p[w.id] && p[w.id].due <= t); };
const learnedCount = ids => { const p = prog(); return ids.filter(w => p[w.id]?.box >= 2).length; };

function bumpStreak() {
  const s = store.get("streak", { last: 0, n: 0 }), t = today();
  if (s.last === t) return;
  store.set("streak", { last: t, n: s.last === t - 1 ? s.n + 1 : 1 });
}
const streak = () => { const s = store.get("streak", { last: 0, n: 0 }); return s.last >= today() - 1 ? s.n : 0; };

const wordLabel = w => (w.art && w.art !== "pl" ? w.art + " " : w.art === "pl" ? "die " : "") + w.word;
const artClass = w => ({ der: "der", die: "die", das: "das", pl: "pl" }[w.art] || "other");

// ---------- views ----------
const views = {};

views.home = () => {
  const total = allWords().length, learned = learnedCount(allWords()), due = dueWords().length;
  const exam = store.get("examDate", "2027-01-31");
  const days = Math.max(0, Math.ceil((new Date(exam) - new Date()) / DAY));
  return `
  <section class="hero">
    <h1>Pass Goethe A2, one day at a time.</h1>
    <p class="lead">Free practice for learners in Nepal: vocabulary, speaking, writing and exam tips. No sign-up. Your progress stays on your device.</p>
  </section>
  <div class="stats">
    <div class="stat"><b>${days}</b><span>days to exam</span><label class="tiny">Exam date <input type="date" id="examDate" value="${exam}"></label></div>
    <div class="stat"><b>${learned}<small>/${total}</small></b><span>words learned</span></div>
    <div class="stat"><b>${streak()}🔥</b><span>day streak</span></div>
  </div>
  ${due ? `<a class="cta" href="#/review">Review ${due} word${due > 1 ? "s" : ""} due today →</a>` : `<a class="cta" href="#/vocab">Start learning words →</a>`}
  <h2>What do you want to practise?</h2>
  <div class="tiles">
    <a class="tile" href="#/vocab"><span class="ti">🟥</span><b>Vocabulary</b><small>Flashcards & quizzes by topic, with audio</small></a>
    <a class="tile" href="#/sprechen"><span class="ti">🟦</span><b>Speaking</b><small>Teil 1, 2, 3 cards, timer and voice recorder</small></a>
    <a class="tile" href="#/schreiben"><span class="ti">✍️</span><b>Writing</b><small>SMS & email tasks with word counter</small></a>
    <a class="tile" href="#/exam"><span class="ti">🎯</span><b>Exam guide</b><small>Format, pass rules, Kathmandu registration</small></a>
  </div>
  <h2>How to use this site</h2>
  <ol class="steps">
    <li><b>Every day:</b> review the words that are due, then learn one new topic.</li>
    <li><b>Speak out loud</b> for 15 minutes in the Speaking section. Record yourself and listen back.</li>
    <li><b>Twice a week</b> write one SMS and one email.</li>
    <li><b>Last 2 weeks:</b> do the official Goethe practice papers as mock exams (links in the Exam guide).</li>
  </ol>`;
};
views.home.after = () => { $("#examDate").onchange = e => { store.set("examDate", e.target.value); render(); }; };

views.vocab = () => {
  const due = dueWords().length;
  return `
  <h1>Vocabulary</h1>
  <p class="lead">Pick a topic. Nouns are coloured by gender: <span class="g der">der</span> <span class="g die">die</span> <span class="g das">das</span> <span class="g pl">plural</span>. Tap 🔊 to hear any word.</p>
  ${due ? `<a class="cta" href="#/review">Review ${due} due word${due > 1 ? "s" : ""} →</a>` : ""}
  <div class="topics">
    ${VOCAB.map(t => { const l = learnedCount(t.words), pct = Math.round(100 * l / t.words.length); return `
      <a class="topic" href="#/topic/${t.id}">
        <span class="ti">${t.icon}</span><b>${esc(t.title)}</b>
        <small>${l}/${t.words.length} learned</small>
        <span class="bar"><i style="width:${pct}%"></i></span>
      </a>`; }).join("")}
  </div>`;
};

views.topic = id => {
  const t = VOCAB.find(x => x.id === id); if (!t) return views.vocab();
  const p = prog();
  return `
  <a class="back" href="#/vocab">← All topics</a>
  <h1>${t.icon} ${esc(t.title)}</h1>
  <div class="actions">
    <a class="btn primary" href="#/cards/${t.id}">Flashcards</a>
    <a class="btn" href="#/quiz/${t.id}">Quiz</a>
    ${t.words.some(w => ["der", "die", "das"].includes(w.art)) ? `<a class="btn" href="#/gender/${t.id}">der/die/das game</a>` : ""}
  </div>
  <table class="wordlist"><thead><tr><th>German</th><th>Plural / Perfekt</th><th>English</th><th></th></tr></thead><tbody>
  ${t.words.map(w => `<tr><td class="w ${artClass(w)}">${esc(wordLabel(w))} ${sayBtn(wordLabel(w))}</td><td>${esc(w.extra)}</td><td>${esc(w.en)}</td><td>${p[w.id]?.box >= 2 ? "✅" : ""}</td></tr>`).join("")}
  </tbody></table>`;
};

// flashcards: used for both a topic and the due-review deck
function cardSession(words, backHref, title) {
  let deck = shuffle(words), i = 0, known = 0;
  const html = () => {
    if (i >= deck.length) return `<div class="done"><h1>🎉 Done!</h1><p>You knew ${known} of ${deck.length}. Words you missed will come back sooner.</p><a class="btn primary" href="${backHref}">Back</a> <a class="btn" href="#/vocab">All topics</a></div>`;
    const w = deck[i];
    return `
    <a class="back" href="${backHref}">← ${esc(title)}</a>
    <p class="count">${i + 1} / ${deck.length}</p>
    <div class="flash ${artClass(w)}" id="flash" tabindex="0">
      <div class="front"><span class="en">${esc(w.en)}</span><small>Think of the German word, then tap to check</small></div>
      <div class="backside"><span class="de">${esc(wordLabel(w))}</span>${w.extra ? `<span class="extra">${esc(w.extra)}</span>` : ""}${sayBtn(wordLabel(w))}</div>
    </div>
    <div class="grade" id="grade" hidden>
      <button class="btn bad" data-k="0">✗ Didn't know</button>
      <button class="btn good" data-k="1">✓ Knew it</button>
    </div>
    <p class="tiny center">Keys: Space = flip · 1 = didn't know · 2 = knew it</p>`;
  };
  const mount = () => {
    app.innerHTML = html();
    const f = $("#flash"); if (!f) return;
    const flip = () => { f.classList.add("flipped"); $("#grade").hidden = false; speak(wordLabel(deck[i])); };
    f.onclick = flip;
    app.querySelectorAll("[data-k]").forEach(b => b.onclick = () => answer(b.dataset.k === "1"));
    document.onkeydown = e => {
      if (e.key === " ") { e.preventDefault(); flip(); }
      else if (f.classList.contains("flipped") && (e.key === "1" || e.key === "2")) answer(e.key === "2");
    };
  };
  const answer = k => { grade(deck[i].id, k); if (k) known++; i++; mount(); };
  return mount;
}

function quizSession(t) {
  const pool = t.words; let qs = shuffle(pool).slice(0, Math.min(10, pool.length)), i = 0, score = 0;
  const mount = () => {
    if (i >= qs.length) { app.innerHTML = `<div class="done"><h1>${score}/${qs.length}</h1><p>${score === qs.length ? "Perfect! 🎉" : "Keep practising. Review the missed words in Flashcards."}</p><a class="btn primary" href="#/quiz/${t.id}">Try again</a> <a class="btn" href="#/topic/${t.id}">Back</a></div>`; return; }
    const w = qs[i], deToEn = Math.random() < .5;
    const opts = shuffle([w, ...shuffle(pool.filter(x => x !== w)).slice(0, 3)]);
    app.innerHTML = `
      <a class="back" href="#/topic/${t.id}">← ${esc(t.title)}</a>
      <p class="count">Question ${i + 1} / ${qs.length} · Score ${score}</p>
      <div class="qbox"><small>${deToEn ? "What does this mean?" : "How do you say this in German?"}</small>
        <h2>${esc(deToEn ? wordLabel(w) : w.en)} ${deToEn ? sayBtn(wordLabel(w)) : ""}</h2></div>
      <div class="opts">${opts.map((o, k) => `<button class="opt" data-i="${k}">${esc(deToEn ? o.en : wordLabel(o))}</button>`).join("")}</div>`;
    app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      const ok = opts[b.dataset.i] === w;
      app.querySelectorAll(".opt").forEach((x, k) => { x.disabled = true; if (opts[k] === w) x.classList.add("right"); });
      if (!ok) b.classList.add("wrong"); else score++;
      grade(w.id, ok); speak(wordLabel(w));
      setTimeout(() => { i++; mount(); }, ok ? 800 : 1800);
    });
  };
  return mount;
}

function genderSession(t) {
  const pool = shuffle(t.words.filter(w => ["der", "die", "das"].includes(w.art))); let i = 0, score = 0;
  const mount = () => {
    if (i >= pool.length) { app.innerHTML = `<div class="done"><h1>${score}/${pool.length}</h1><p>Gender is worth points in Schreiben and Sprechen. Repeat until you get them all!</p><a class="btn primary" href="#/gender/${t.id}">Again</a> <a class="btn" href="#/topic/${t.id}">Back</a></div>`; return; }
    const w = pool[i];
    app.innerHTML = `
      <a class="back" href="#/topic/${t.id}">← ${esc(t.title)}</a>
      <p class="count">${i + 1} / ${pool.length} · Score ${score}</p>
      <div class="qbox"><small>der, die or das?</small><h2>${esc(w.word)}</h2><p class="tiny">${esc(w.en)}</p></div>
      <div class="opts three">${["der", "die", "das"].map(a => `<button class="opt g-${a}" data-a="${a}">${a}</button>`).join("")}</div>`;
    app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      const ok = b.dataset.a === w.art; if (ok) score++;
      app.querySelectorAll(".opt").forEach(x => { x.disabled = true; if (x.dataset.a === w.art) x.classList.add("right"); });
      if (!ok) b.classList.add("wrong");
      speak(w.art + " " + w.word);
      setTimeout(() => { i++; mount(); }, ok ? 700 : 1600);
    });
  };
  return mount;
}

// ---------- speaking ----------
views.sprechen = () => `
  <h1>Speaking (Sprechen)</h1>
  <p class="lead">About 15 minutes, with a partner, 2 examiners. No preparation time. You need <b>15 of 25 points</b>. Always speak <b>out loud</b> here, even when practising alone.</p>
  <div class="tiles">
    <a class="tile" href="#/teil1"><span class="ti">1️⃣</span><b>Teil 1: Questions</b><small>Ask & answer with word cards · 4 points</small></a>
    <a class="tile" href="#/teil2"><span class="ti">2️⃣</span><b>Teil 2: About you</b><small>Talk 1–1.5 min about a topic · 8 points</small></a>
    <a class="tile" href="#/teil3"><span class="ti">3️⃣</span><b>Teil 3: Plan together</b><small>Suggest, agree, decline · 8 points</small></a>
    <a class="tile" href="#/phrases"><span class="ti">💬</span><b>Phrase bank</b><small>Sentences to learn by heart</small></a>
  </div>
  <div class="note"><b>Pronunciation is worth 5 points.</b> Tap 🔊 everywhere to hear German, then copy it (shadowing).</div>
  ${recorderHTML()}`;
views.sprechen.after = () => mountRecorder();

views.teil1 = () => {
  const cards = shuffle(SPRECHEN.teil1).slice(0, 4);
  return `
  <a class="back" href="#/sprechen">← Speaking</a>
  <h1>Teil 1: Fragen zur Person</h1>
  <p class="lead">You get 4 word cards. For each card, <b>ask a question</b> with that word, then <b>answer it</b> yourself in 2 sentences. Tap a card to see a model.</p>
  <div class="wcards">${cards.map(c => `
    <details class="wcard"><summary><small>Deutsch A2</small><b>${esc(c.card)}</b></summary>
      <p><b>Sie:</b> ${esc(c.sie)} ${sayBtn(c.sie)}</p>
      <p><b>du:</b> ${esc(c.du)} ${sayBtn(c.du)}</p>
      <p class="hint">Answer idea: ${esc(c.hint)}</p></details>`).join("")}</div>
  <button class="btn primary" onclick="render()">New cards ↻</button>
  ${recorderHTML()}`;
};
views.teil1.after = () => mountRecorder();

views.teil2 = () => {
  const c = pick(SPRECHEN.teil2);
  return `
  <a class="back" href="#/sprechen">← Speaking</a>
  <h1>Teil 2: Über sich erzählen</h1>
  <p class="lead">Look at the card for 20 seconds, then speak for <b>60–90 seconds</b>. Say 2 sentences per prompt. Use <b>weil</b> and one sentence in the <b>Perfekt</b>.</p>
  <div class="bigcard"><h2>${esc(c.q)} ${sayBtn(c.q)}</h2>
    <div class="prompts">${c.p.map(x => `<span>${esc(x)}</span>`).join("")}</div></div>
  <div class="timer"><span id="time">1:30</span><button class="btn primary" id="tstart">Start 90 s timer</button></div>
  <details class="model"><summary>Template that works for every card</summary>
    <p>Ich möchte über … sprechen. <b>Normalerweise</b> … <b>Am Wochenende</b> … <b>Ich finde das gut, weil</b> … <b>Letzte Woche habe ich</b> … <b>Am liebsten</b> …</p></details>
  ${c.model ? `<details class="model"><summary>Model answer</summary><p>${esc(c.model)} ${sayBtn(c.model)}</p></details>` : ""}
  <details class="model"><summary>Examiner follow-up questions</summary><p>Und was machen Sie nicht gern? · Wie oft machen Sie das? · Warum? → always answer with <b>weil</b>.</p></details>
  <button class="btn" onclick="render()">Another card ↻</button>
  ${recorderHTML()}`;
};
views.teil2.after = () => { mountRecorder(); mountTimer(90); };

views.teil3 = () => {
  const t = pick(SPRECHEN.teil3);
  const body = t.type === "mindmap"
    ? `<div class="mindmap"><div class="center">${esc(t.task)}</div>${t.points.map(p => `<span>${esc(p)}</span>`).join("")}</div>`
    : `<div class="cal"><div><h3>Your diary (A)</h3><ul>${t.a.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
       <div><h3>Partner's diary (B)</h3><ul>${t.b.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></div>
       <p class="tiny">Practising alone? Play both roles. Find the free time slot together.</p>`;
  return `
  <a class="back" href="#/sprechen">← Speaking</a>
  <h1>Teil 3: Gemeinsam etwas planen</h1>
  <p class="lead"><b>${esc(t.task)}</b> About 5 minutes. Make suggestions, react to your partner, give reasons, agree at the end.</p>
  ${body}
  <div class="timer"><span id="time">5:00</span><button class="btn primary" id="tstart">Start 5 min timer</button></div>
  ${phraseTable()}
  <button class="btn" onclick="render()">Another task ↻</button>
  ${recorderHTML()}`;
};
views.teil3.after = () => { mountRecorder(); mountTimer(300); };

const phraseTable = () => `<div class="phrases">${SPRECHEN.phrases.map(g => `
  <div class="pgroup"><h3>${esc(g.fn)}</h3>${g.list.map(p => `<p>${esc(p)} ${sayBtn(p)}</p>`).join("")}</div>`).join("")}</div>`;
views.phrases = () => `<a class="back" href="#/sprechen">← Speaking</a><h1>Phrase bank</h1>
  <p class="lead">Learn these by heart. They work in Teil 3 and in emails. Examiners score <b>interaction</b>, so ask your partner questions.</p>${phraseTable()}`;

function mountTimer(sec) {
  const b = $("#tstart"), out = $("#time"); let id = null;
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  b.onclick = () => {
    if (id) { clearInterval(id); id = null; out.textContent = fmt(sec); b.textContent = "Start timer"; return; }
    let left = sec; b.textContent = "Stop";
    id = setInterval(() => { left--; out.textContent = fmt(left); if (left <= 0) { clearInterval(id); id = null; out.textContent = "Time! ⏰"; b.textContent = "Restart"; } }, 1000);
  };
}

// voice recorder (stays on the device)
const recorderHTML = () => `<div class="rec"><b>🎙️ Record yourself</b><span class="tiny">Listen back and find 3 mistakes. Nothing is uploaded.</span>
  <div><button class="btn" id="recBtn">● Record</button> <audio id="recAudio" controls hidden></audio></div></div>`;
let mediaRec = null;
function mountRecorder() {
  const b = $("#recBtn"); if (!b) return;
  if (!navigator.mediaDevices?.getUserMedia) { b.disabled = true; b.textContent = "Recording not supported here"; return; }
  b.onclick = async () => {
    if (mediaRec?.state === "recording") { mediaRec.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = []; mediaRec = new MediaRecorder(stream);
      mediaRec.ondataavailable = e => chunks.push(e.data);
      mediaRec.onstop = () => { stream.getTracks().forEach(t => t.stop()); const a = $("#recAudio"); if (a) { a.src = URL.createObjectURL(new Blob(chunks)); a.hidden = false; } b.textContent = "● Record again"; b.classList.remove("recording"); };
      mediaRec.start(); b.textContent = "■ Stop"; b.classList.add("recording");
    } catch { b.textContent = "Microphone blocked: allow it in your browser"; }
  };
}

// ---------- writing ----------
const WRITING = [
  { type: "SMS", reg: "du", min: 20, max: 30, task: "You are late for a meeting with your friend Anna.", pts: ["Say sorry", "Say why", "Suggest a new place and time"],
    model: "Hallo Anna, es tut mir leid, ich komme zu spät, weil mein Bus Verspätung hat. Wollen wir uns um 18:30 Uhr im Café am Bahnhof treffen? Bis gleich, Ram" },
  { type: "SMS", reg: "du", min: 20, max: 30, task: "You moved to a new flat. Write to your friend Tom.", pts: ["Where you live now", "What you like about the flat", "Invite him"],
    model: "Hallo Tom, ich bin umgezogen! Ich wohne jetzt in der Gartenstraße. Die Wohnung ist hell und hat einen Balkon. Komm doch am Samstag zum Kaffee! Liebe Grüße, Sita" },
  { type: "SMS", reg: "du", min: 20, max: 30, task: "You can't go to the cinema with Lisa tomorrow.", pts: ["Cancel", "Say why", "Suggest another day"],
    model: "Hallo Lisa, leider kann ich morgen nicht ins Kino gehen, weil ich arbeiten muss. Hast du am Sonntag Zeit? Der Film läuft auch um 19 Uhr. Viele Grüße, Hari" },
  { type: "SMS", reg: "du", min: 20, max: 30, task: "You are ill and can't come to football practice.", pts: ["Say you can't come", "Say why", "Ask what the next date is"] },
  { type: "Email", reg: "Sie", min: 30, max: 40, task: "You booked a hotel room for Friday but can only arrive on Sunday.", pts: ["Why you are writing", "How long you will stay", "Ask for the new price"],
    model: "Sehr geehrte Damen und Herren, ich habe ein Zimmer für Freitag reserviert. Leider kann ich erst am Sonntag kommen. Ich möchte zwei Nächte bleiben. Könnten Sie mir bitte sagen, wie viel das Zimmer dann kostet? Mit freundlichen Grüßen, Ram Sharma" },
  { type: "Email", reg: "Sie", min: 30, max: 40, task: "Your boss, Herr Müller, invited you to his birthday party.", pts: ["Thank him and accept", "Ask if you can bring your partner", "Ask the way"],
    model: "Sehr geehrter Herr Müller, vielen Dank für Ihre Einladung. Ich komme sehr gern zu Ihrer Feier. Darf ich meinen Mann mitbringen? Könnten Sie mir bitte sagen, wie ich zu Ihnen komme? Mit freundlichen Grüßen, Sita Thapa" },
  { type: "Email", reg: "Sie", min: 30, max: 40, task: "The heating in your flat is broken. Write to your landlord, Frau Weber.", pts: ["What the problem is", "Since when", "Ask when someone can come"] },
  { type: "Email", reg: "Sie", min: 30, max: 40, task: "Write to a language school about a German course.", pts: ["Which course you want", "When you have time", "Ask about the price"] }
];
views.schreiben = () => {
  const i = store.get("wTask", 0) % WRITING.length, t = WRITING[i];
  return `
  <h1>Writing (Schreiben)</h1>
  <p class="lead">30 minutes, 2 texts: an <b>SMS</b> (du, 20–30 words) and an <b>email</b> (Sie, 30–40 words). Cover <b>all 3 points</b>. Fewer than half the words or off topic = <b>0 points</b>.</p>
  <div class="bigcard"><small>${t.type} · ${t.reg} · ${t.min}–${t.max} words</small><h2>${esc(t.task)}</h2>
    <ul class="checks">${t.pts.map(p => `<li><label><input type="checkbox"> ${esc(p)}</label></li>`).join("")}</ul></div>
  <textarea id="wtext" rows="7" placeholder="Write your ${t.type} here…">${esc(store.get("wDraft" + i, ""))}</textarea>
  <p class="wc" id="wc"></p>
  <div class="note"><b>Before you finish:</b> greeting + closing? ${t.reg === "Sie" ? "Sie / Ihnen with capital letters?" : "du all the way through?"} Verb at the end after <b>weil / dass / wenn</b>?</div>
  ${t.model ? `<details class="model"><summary>Model answer</summary><p>${esc(t.model)}</p></details>` : ""}
  <details class="model"><summary>Common mistakes</summary><ul>
    <li>❌ Ich habe umgezogen → ✅ Ich <b>bin</b> umgezogen</li>
    <li>❌ …, weil ich habe keine Zeit → ✅ …, weil ich keine Zeit <b>habe</b></li>
    <li>❌ in der Stadtzentrum → ✅ <b>im</b> Stadtzentrum</li>
    <li>❌ Ich möchte dir einladen → ✅ Ich möchte <b>dich</b> einladen</li>
    <li>❌ Mit freundlich Grüßen → ✅ Mit freundlich<b>en</b> Grüßen</li>
    <li>❌ "Liebe Frau …" to a hotel → ✅ <b>Sehr geehrte Damen und Herren</b></li></ul></details>
  <div class="actions"><button class="btn" id="wprev">← Previous task</button><button class="btn primary" id="wnext">Next task →</button></div>`;
};
views.schreiben.after = () => {
  const i = store.get("wTask", 0) % WRITING.length, t = WRITING[i], ta = $("#wtext"), wc = $("#wc");
  const upd = () => {
    const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
    const cls = n < t.min / 2 ? "bad" : n < t.min ? "warn" : n > t.max + 10 ? "warn" : "ok";
    wc.className = "wc " + cls;
    wc.textContent = `${n} words · target ${t.min}–${t.max}` + (cls === "bad" ? " · under half = 0 points!" : cls === "ok" ? " ✓" : "");
    store.set("wDraft" + i, ta.value);
  };
  ta.oninput = upd; upd();
  $("#wnext").onclick = () => { store.set("wTask", i + 1); render(); };
  $("#wprev").onclick = () => { store.set("wTask", (i - 1 + WRITING.length) % WRITING.length); render(); };
};

// ---------- exam guide ----------
views.exam = () => `
  <h1>Exam guide: Goethe-Zertifikat A2</h1>
  <p class="lead">Adult version, as described in the Goethe rules (1 Sept 2025). Always confirm dates and fees with your exam centre.</p>
  <h2>Format</h2>
  <table class="wordlist"><thead><tr><th>Module</th><th>Time</th><th>Parts</th><th>Points</th></tr></thead><tbody>
    <tr><td>Lesen (reading)</td><td>30 min</td><td>4 Teile, 20 questions</td><td>25</td></tr>
    <tr><td>Hören (listening)</td><td>~30 min</td><td>4 Teile, 20 questions. Teil 1 & 4 played twice, Teil 2 & 3 once</td><td>25</td></tr>
    <tr><td>Schreiben (writing)</td><td>30 min</td><td>SMS (20–30 words) + email (30–40 words)</td><td>25</td></tr>
    <tr><td>Sprechen (speaking)</td><td>~15 min</td><td>3 Teile, in pairs</td><td>25</td></tr></tbody></table>
  <div class="note"><b>To pass you need all three:</b> 60/100 in total · at least 45/75 in the written part · at least 15/25 in Sprechen. A2 is one exam: you can't pass modules separately.</div>
  <h2>Top exam tricks</h2>
  <ul class="tips">
    <li><b>Lesen:</b> the right answer usually <b>rephrases</b> the text (Uni = Hochschule). An option that copies words from the text is often a trap.</li>
    <li><b>Lesen Teil 2:</b> think about the action. "Have shoes repaired" = repair shop, not the shoe department.</li>
    <li><b>Lesen Teil 4:</b> one person has no matching ad. Every need must match.</li>
    <li><b>Hören:</b> the answer usually comes after <b>aber, doch, leider, eigentlich, sondern</b>.</li>
    <li><b>Hören Teil 4:</b> "ich hoffe…" (hope) is not the same as "already done".</li>
    <li><b>Sprechen:</b> keep talking. Silence loses points; small mistakes don't.</li></ul>
  <h2>Exam in Nepal: Goethe-Zentrum Kathmandu</h2>
  <ul class="tips">
    <li>📍 298 Radha Krishna Marg, Ekantakuna Height, Lalitpur · ☎ +977 1 5424027</li>
    <li><b>Registration for A1/A2 is usually in person</b>, first come, first served. Go early. Watch their Facebook/Instagram for dates.</li>
    <li>Bring your <b>original ID + a photocopy</b>. Don't pay until they confirm your seat.</li>
    <li>Fee (check current): €75 external / €45 GZK students, paid in NPR.</li>
    <li>Exam day: original ID only (no photocopy, no driving licence). No phones or dictionaries.</li>
    <li>Results in up to 20 working days, posted at the centre and on social media.</li></ul>
  <h2>Official free practice papers</h2>
  <ul class="tips">
    <li><a href="https://www.goethe.de/pro/relaunch/prf/materialien/A2/A2_Modellsatz_Erwachsene.pdf" target="_blank" rel="noopener">A2 Modellsatz (sample exam, PDF)</a></li>
    <li><a href="https://www.goethe.de/pro/relaunch/prf/materialien/A2/A2_Uebungssatz_Erwachsene.pdf" target="_blank" rel="noopener">A2 Übungssatz 01 (practice set, PDF)</a></li>
    <li><a href="https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_A2_Wortliste.pdf" target="_blank" rel="noopener">Official A2 word list (PDF)</a></li>
    <li><a href="https://www.goethe.de/en/spr/prf/ueb/pa2.html" target="_blank" rel="noopener">Goethe A2 practice page (audio)</a></li></ul>
  <p class="tiny">Save the official papers for the last 2 weeks and do them as timed mock exams.</p>`;

// ---------- router ----------
const app = document.getElementById("app");
const routes = {
  "": () => views.home(), vocab: () => views.vocab(), topic: id => views.topic(id),
  sprechen: () => views.sprechen(), teil1: () => views.teil1(), teil2: () => views.teil2(), teil3: () => views.teil3(),
  phrases: () => views.phrases(), schreiben: () => views.schreiben(), exam: () => views.exam()
};
const sessions = {
  cards: id => { const t = VOCAB.find(x => x.id === id); return t && cardSession(t.words, `#/topic/${id}`, t.title); },
  review: () => cardSession(dueWords(), "#/vocab", "Vocabulary"),
  quiz: id => { const t = VOCAB.find(x => x.id === id); return t && quizSession(t); },
  gender: id => { const t = VOCAB.find(x => x.id === id); return t && genderSession(t); }
};
function render() {
  document.onkeydown = null; speechSynthesis?.cancel?.();
  const [name = "", arg] = location.hash.replace(/^#\/?/, "").split("/");
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("active", a.dataset.r === (["topic", "cards", "quiz", "gender", "review"].includes(name) ? "vocab" : ["teil1", "teil2", "teil3", "phrases"].includes(name) ? "sprechen" : name)));
  if (sessions[name]) {
    if (name === "review" && !dueWords().length) { app.innerHTML = `<div class="done"><h1>Nothing due 🎉</h1><p>Learn a new topic instead.</p><a class="btn primary" href="#/vocab">Topics</a></div>`; return; }
    const m = sessions[name](arg); if (m) { m(); window.scrollTo(0, 0); return; }
  }
  const v = routes[name] || routes[""];
  app.innerHTML = v(arg);
  const key = name || "home"; views[key]?.after?.();
  window.scrollTo(0, 0);
}
window.render = render;
addEventListener("hashchange", render);
render();
