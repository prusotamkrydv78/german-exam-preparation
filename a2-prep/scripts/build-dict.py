"""Builds the dictionary (public/dict/v1) from the English Wiktionary.

Words, meanings, forms: English Wiktionary (CC BY-SA 4.0), read out by Wiktextract, https://kaikki.org/dictionary/German/
Which words are common: FrequencyWords by Hermit Dave (CC BY-SA 4.0), from OpenSubtitles.
The files in public/dict are therefore CC BY-SA 4.0 too: see src/app/credits.

  curl -LO https://kaikki.org/dictionary/German/kaikki.org-dictionary-German.jsonl.gz
  curl -LO https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/de/de_50k.txt
  python scripts/build-dict.py kaikki.org-dictionary-German.jsonl.gz de_50k.txt

Three kinds of files, each cut into small parts by the first letters, so that a phone loads little:
  s  what the search shows: [word, "f" and lemmas] for a form, [word, article, short meaning, how common, rude] for a word
  e  the full entries of a word
  x  English to German: [english, [article + word, ...]]
File names end in _ because Windows does not allow a file called con.json.
A part that would be too big is split by one more letter. The file with the shorter name then keeps only the most common rows.
"""
import gzip, json, re, shutil, sys, unicodedata
from collections import defaultdict
from pathlib import Path

OUT = Path(__file__).parent.parent / "public" / "dict" / "v1"
MAX = {"s": 90_000, "e": 160_000, "x": 90_000}
TOP = 60
POS = {"noun": "noun", "verb": "verb", "adj": "adjective", "adv": "adverb", "name": "name", "phrase": "phrase", "intj": "exclamation", "num": "number", "pron": "pronoun",
       "suffix": "ending", "prefix": "prefix", "proverb": "saying", "prep": "preposition", "prep_phrase": "phrase", "conj": "conjunction", "det": "determiner",
       "contraction": "short form", "article": "article", "particle": "particle", "postp": "postposition", "circumpos": "preposition"}
OLD = {"obsolete", "archaic", "historical"}
RUDE = {"vulgar", "offensive", "derogatory", "slur", "ethnic-slur"}
LABELS = ["transitive", "intransitive", "reflexive", "impersonal", "colloquial", "informal", "formal", "slang", "literary", "figuratively", "dated", "archaic", "obsolete", "historical", "rare",
          "regional", "Austria", "Switzerland", "vulgar", "offensive", "derogatory", "with-accusative", "with-dative", "with-genitive", "in-plural", "plural-only", "uncountable"]
ART = {"masculine": "der", "feminine": "die", "neuter": "das"}


def norm(s):
    s = s.lower().replace("ß", "ss")
    s = "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c))
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", s)).strip()


def common(path):
    rank = {}
    for i, l in enumerate(open(path, encoding="utf8")):
        rank.setdefault(l.split()[0], i + 1)
    return rank


PERSON = [("first-person", "singular"), ("second-person", "singular"), ("third-person", "singular"), ("first-person", "plural"), ("second-person", "plural"), ("third-person", "plural")]


def join(forms, n=2):
    return " / ".join(list(dict.fromkeys(forms))[:n])


def verb(forms):
    table = [(f["form"], set(f.get("tags", []))) for f in forms if f.get("source") == "conjugation"]
    table = [(w, t) for w, t in table if not t & {"table-tags", "inflection-template", "class", "multiword-construction", "subordinate-clause"}]
    if not any("present" in t and "indicative" in t for _, t in table):
        return None
    def six(*need):
        return [join(w for w, t in table if set(need) <= t and p in t and n in t) for p, n in PERSON]
    v = {"pr": six("indicative", "present"), "pt": six("indicative", "preterite"), "k2": six("subjunctive-ii"), "k1": six("subjunctive-i"),
         "im": [join(w for w, t in table if "imperative" in t and n in t) for n in ("singular", "plural")],
         "pp": join(w for w, t in table if {"participle", "past"} <= t), "p1": join(w for w, t in table if {"participle", "present"} <= t),
         "ax": join((w for w, t in table if "auxiliary" in t and w in ("haben", "sein")), 2)}
    return v if v["pr"][2] else None


def noun(forms):
    table = [(f["form"], set(f.get("tags", []))) for f in forms if f.get("source") == "declension"]
    cell = lambda case, n: join(re.sub(r"^(der|die|das|des|dem|den) ", "", w) for w, t in table if case in t and n in t and not t & {"table-tags", "strong", "weak", "mixed"})
    d = [[cell(c, n) for c in ("nominative", "accusative", "dative", "genitive")] for n in ("singular", "plural")]
    if d[0][2] == d[0][0] + " / " + d[0][0] + "e": d[0][2] = d[0][0]  # dem Tische: nobody says that today
    return d if any(d[0]) or any(d[1]) else None


def example(sense):
    for x in sense.get("examples", []):
        de, en = x.get("text", ""), x.get("english") or x.get("translation") or ""
        # only the short sentences written for Wiktionary, never quotations from books
        if x.get("type") == "example" and not x.get("ref") and en and 8 <= len(de) <= 110 and "\n" not in de and "―" not in de:
            return [de, en]


def main(data, freq):
    rank = common(freq)
    entries, forms, info = defaultdict(list), defaultdict(set), {}
    for l in gzip.open(data, "rt", encoding="utf8"):
        d = json.loads(l)
        word, pos = d["word"], POS.get(d.get("pos"))
        if not pos or len(word) > 60 or not norm(word):
            continue
        senses, targets = [], []
        for s in d["senses"]:
            g = (s.get("glosses") or [""])[-1].strip()
            if not g or "no-gloss" in s.get("tags", []):
                continue
            female = re.match(r"(female|male|feminine) equivalent", g)
            if s.get("form_of") and not female and not re.match(r"(diminutive|gerund|agent noun)", g):
                targets += [f["word"] for f in s["form_of"]]
                continue
            if re.search(r"^(an?|the)?\s*([\w-]+ )*surname\b", g) and d.get("pos") == "name":
                continue
            tags = set(s.get("tags", []))
            senses.append((g, [t.replace("-", " ") for t in LABELS if t in tags], example(s), tags))
        if not senses:
            for t in targets:
                if t != word:
                    forms[word].add(t)
            continue
        senses.sort(key=lambda s: bool(s[3] & OLD))
        rude = bool(senses[0][3] & RUDE)
        e = {"p": pos, "s": [[g, lab, *([ex] if ex and not tags & RUDE else [])] for g, lab, ex, tags in senses[:12]]}
        ipa = next((x["ipa"] for x in d.get("sounds", []) if x.get("ipa", "").startswith("/")), None)
        if ipa: e["i"] = ipa
        note = next((t.get("expansion") for t in d.get("info_templates", []) if "with" in t.get("expansion", "")), None)
        if note: e["n"] = note.strip("[]()")
        f = d.get("forms", [])
        shown = []
        if pos in ("noun", "name"):
            head = " ".join(h.get("expansion", "") for h in d.get("head_templates", []))
            head = re.sub(re.escape(word), "", head, count=1)
            g = re.match(r"\s*(?:\([^)]*\)\s*)?((?:[mfn]|pl)(?:\s*(?:or|,|/)\s*(?:[mfn]|pl))*)\b", head)
            if g: e["a"] = list(dict.fromkeys({"m": "der", "f": "die", "n": "das", "pl": "pl"}[x] for x in re.findall(r"pl|[mfn]", g[1])))
            t = noun(f)
            if t:
                e["d"] = t
                shown = [x for row in t for c in row for x in c.split(" / ")]
            shown += [x["form"] for x in f if x.get("tags") in (["plural"], ["genitive"])]
            pl = join(x["form"] for x in f if x.get("tags") == ["plural"])
            if pl and not t: e["pl"] = pl
        elif pos == "verb":
            v = verb(f)
            if v:
                # "to get up [auxiliary sein]": the helper of the first meaning comes first
                hint = re.search(r"auxiliary:? (haben|sein)", " ".join((x.get("raw_glosses") or x.get("glosses") or [""])[-1] for x in d["senses"]))
                if hint and "/" in v["ax"]: v["ax"] = hint[1] + " / " + ("haben" if hint[1] == "sein" else "sein")
                e["v"] = v
                shown = [x for k in ("pr", "pt", "k2", "k1", "im") for c in v[k] for x in c.split(" / ")] + v["pp"].split(" / ") + v["p1"].split(" / ")
                shown += [x["form"] for x in f if "infinitive-zu" in x.get("tags", []) or ("subordinate-clause" in x.get("tags", []) and " " not in x["form"])]
        elif pos == "adjective":
            c = join(x["form"] for x in f if x.get("tags") == ["comparative"])
            s = join(x["form"] for x in f if x.get("tags") == ["superlative"])
            if c or s: e["c"] = [c, s]
            m = next((x["form"] for x in f if {"strong", "masculine", "nominative", "singular"} <= set(x.get("tags", [])) and x["form"].endswith("er") and not {"comparative", "superlative"} & set(x["tags"])), None)
            if m: e["t"] = m[:-2]
            shown = [x for x in (c + " / " + s).replace("am ", "").split(" / ")]
            if m and not norm(word) == norm(m[:-2]): shown += [m[:-2] + x for x in ("e", "en", "em", "er", "es")]
        for x in shown:
            x = re.sub(r"!$", "", x).strip()
            if x and x != word and x not in ("-", "—") and len(x) < 60:
                forms[x].add(word)
        entries[word].append(e)
        info[word] = info.get(word, True) and rude

    # how common a word is: its best form counts, but a form that is a word itself helps only a little
    best = {w: rank.get(w.lower(), 99999) for w in entries}
    for x, ls in forms.items():
        r = rank.get(x.split(" ")[0].lower() if " " not in x else x.lower(), 99999)
        for lemma in ls:
            if lemma in best and x not in entries: best[lemma] = min(best[lemma], r + 200)
    for w, es in entries.items():
        if all(e["p"] == "name" for e in es): best[w] = max(best[w], 20000)  # Frank is also a name

    s, x, eng = defaultdict(list), defaultdict(list), defaultdict(dict)
    for w, es in entries.items():
        arts = list(dict.fromkeys(a for e in es for a in e.get("a", [])))
        s[norm(w)].append([w, "/".join(arts), es[0]["s"][0][0][:70], best[w], int(info[w])])
        if info[w]: continue
        for ei, e in enumerate(es):
            for si, sense in enumerate(e["s"][:6]):
                if {"obsolete", "archaic"} & set(sense[1]): continue
                if re.match(r"[a-z /-]*\b(gerund|form|spelling|diminutive|abbreviation|initialism|synonym|clipping|ellipsis|contraction|plural|genitive|dative|participle|misspelling|nominalization) of\b", sense[0]): continue
                gloss = re.sub(r"\([^)]*\)|\[[^\]]*\]", " ", sense[0])
                for ki, part in enumerate(re.split(r"[,;:/]", gloss)[:6]):
                    k = re.sub(r"^(to|a|an|the) ", "", norm(part))
                    if not k or len(k.split()) > 3 or len(k) > 40: continue
                    score = best[w] + si * 900 + ki * 250 + ei * 600 + (15000 if e["p"] == "name" else 0) + (4000 if {"dated", "rare", "regional", "slang", "derogatory"} & set(sense[1]) else 0)
                    key = ("/".join(e.get("a", [])) + " " + w).strip()
                    eng[k][key] = min(eng[k].get(key, 10**9), score)
    for f, ls in forms.items():
        ls = sorted((l for l in ls if l in entries), key=lambda l: best[l])[:4]
        if ls: s[norm(f)].append([f, "f", *ls])
    for k, ws in eng.items():
        top = sorted(ws.items(), key=lambda t: t[1])
        x[k] = [[k, [w for w, _ in top[:10]], top[0][1]]]
    e = defaultdict(list)
    for w, es in entries.items(): e[norm(w)].append([w, es])

    if OUT.exists(): shutil.rmtree(OUT)
    split = {}
    def write(kind, rows, weight):
        deep = split.setdefault(kind, [])
        (OUT / kind).mkdir(parents=True)
        dump = lambda name, r: (OUT / kind / f"{name.replace(' ', '_')}_.json").write_text(json.dumps(r, ensure_ascii=False, separators=(",", ":")), encoding="utf8", newline="\n")
        def cut(name, keys):
            if sum(len(json.dumps(rows[k], ensure_ascii=False)) for k in keys) <= MAX[kind] or len(name) > 9:
                return dump(name, [r for k in sorted(keys) for r in rows[k]])
            deep.append(name)
            own = [k for k in keys if k == name]
            top = [] if kind == "e" else sorted((k for k in keys if k != name), key=lambda k: min(map(weight, rows[k])))[:TOP]
            dump(name, [r for k in own + top for r in rows[k]])
            parts = defaultdict(list)
            for k in keys:
                if k != name: parts[k[:len(name) + 1]].append(k)
            for p, ks in parts.items(): cut(p, ks)
        first = defaultdict(list)
        for k in rows: first[k[0]].append(k)
        for p, ks in first.items(): cut(p, ks)
        return first
    write("s", s, lambda r: 99999 if r[1] == "f" else r[3] + r[4] * 99999)
    write("e", e, None)
    write("x", x, lambda r: r[2])
    (OUT / "parts.json").write_text(json.dumps({"words": len(entries), "deep": split}, separators=(",", ":")), encoding="utf8", newline="\n")
    (OUT / "LICENSE.txt").write_text("The dictionary files in this folder are made from the English Wiktionary (https://en.wiktionary.org), read out by Wiktextract (https://kaikki.org),\nand from FrequencyWords by Hermit Dave (https://github.com/hermitdave/FrequencyWords).\nThey are shared under CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/\nChanges: shortened, sorted, old quotations and surnames left out.\n", encoding="utf8", newline="\n")
    print(len(entries), "words,", sum(len(v) for v in entries.values()), "entries,", len(forms), "forms,", len(x), "English keys")


main(sys.argv[1], sys.argv[2])
