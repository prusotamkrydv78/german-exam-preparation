import sys, re, html
from pathlib import Path
import markdown

root = Path(sys.argv[1])
src, out = root / "md", root / "html"

CSS = """
:root{--bg:#fbfaf7;--fg:#1f2328;--muted:#5b6470;--line:#e3e0d8;--accent:#b4232a;--soft:#f3f0e8}
@media (prefers-color-scheme:dark){:root{--bg:#16181c;--fg:#e6e6e6;--muted:#9aa3ad;--line:#2c3038;--accent:#ff7a72;--soft:#1f232a}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.wrap{display:flex;max-width:1280px;margin:0 auto}
nav.toc{position:sticky;top:0;align-self:flex-start;width:270px;height:100vh;overflow:auto;padding:24px 16px;border-right:1px solid var(--line);font-size:14px}
nav.toc a{color:var(--muted);text-decoration:none;display:block;padding:3px 0}
nav.toc a:hover{color:var(--accent)}
nav.toc .l3{padding-left:14px}
nav.toc .home{font-weight:600;color:var(--accent);margin-bottom:12px}
main{flex:1;min-width:0;padding:32px 48px 96px;max-width:900px}
h1{font-size:2rem;line-height:1.2;margin-top:0}
h2{margin-top:2.4em;padding-top:.4em;border-top:2px solid var(--line)}
h3{margin-top:1.8em}
a{color:var(--accent)}
table{border-collapse:collapse;width:100%;margin:1em 0;font-size:15px;display:block;overflow-x:auto}
th,td{border:1px solid var(--line);padding:7px 10px;text-align:left;vertical-align:top}
th{background:var(--soft)}
tr:nth-child(even) td{background:color-mix(in srgb,var(--soft) 50%,transparent)}
code{background:var(--soft);padding:1px 5px;border-radius:4px;font-size:.92em}
pre{background:var(--soft);padding:14px;border-radius:6px;overflow:auto}
blockquote{margin:1em 0;padding:10px 16px;border-left:4px solid var(--accent);background:var(--soft)}
input[type=checkbox]{transform:scale(1.2);margin-right:6px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.card{display:block;padding:16px;border:1px solid var(--line);border-radius:8px;text-decoration:none;color:var(--fg);background:var(--soft)}
.card:hover{border-color:var(--accent)}
.card small{color:var(--muted)}
@media (max-width:860px){nav.toc{display:none}main{padding:20px}}
@media print{nav.toc{display:none}}
"""

def slug(t):
    return re.sub(r"[^\w]+", "-", t.lower()).strip("-")

pages = []
for f in sorted(src.rglob("*.md")):
    rel = f.relative_to(src).with_suffix(".html")
    dest = out / rel
    dest.parent.mkdir(parents=True, exist_ok=True)
    text = f.read_text(encoding="utf-8")
    text = re.sub(r"^(\s*[-*] )\[ \]", r"\1<input type='checkbox'>", text, flags=re.M)
    text = re.sub(r"^(\s*[-*] )\[x\]", r"\1<input type='checkbox' checked>", text, flags=re.M)
    md = markdown.Markdown(extensions=["tables", "fenced_code", "toc", "sane_lists"],
                           extension_configs={"toc": {"slugify": lambda v, s: slug(v)}})
    body = md.convert(text)
    body = re.sub(r'href="([^"#:]+)\.md(#[^"]*)?"', lambda m: f'href="{m.group(1)}.html{m.group(2) or ""}"', body)
    m = re.search(r"<h1[^>]*>(.*?)</h1>", body)
    title = re.sub("<.*?>", "", m.group(1)) if m else f.stem
    toc = []
    for tok in md.toc_tokens:
        lst = [tok] if tok["level"] >= 2 else tok["children"]
        for t in lst:
            toc.append(f'<a href="#{t["id"]}">{t["name"]}</a>')
            toc += [f'<a class="l3" href="#{c["id"]}">{c["name"]}</a>' for c in t["children"]]
    home = "../" * (len(rel.parts) - 1) + "index.html"
    # checkbox persistence
    js = """<script>document.querySelectorAll('input[type=checkbox]').forEach((c,i)=>{const k=location.pathname+'#cb'+i;c.checked=localStorage.getItem(k)==='1'||c.checked;c.onchange=()=>localStorage.setItem(k,c.checked?'1':'0')})</script>"""
    dest.write_text(f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(title)}</title>
<style>{CSS}</style></head><body><div class="wrap">
<nav class="toc"><a class="home" href="{home}">← All documents</a>{''.join(toc)}</nav>
<main>{body}</main></div>{js}</body></html>""", encoding="utf-8")
    pages.append((rel.as_posix(), title, str(f.relative_to(src).parent)))

groups = {}
for rel, title, folder in pages:
    groups.setdefault(folder, []).append((rel, title))
order = ["plan", ".", "reports"] + sorted(k for k in groups if k not in ("plan", ".", "reports"))
names = {"plan": "Full study plan (start here)", ".": "Short study plan", "reports": "Reports (start here)"}
sections = ""
for k in order:
    if k not in groups: continue
    cards = "".join(f'<a class="card" href="{r}"><b>{html.escape(t)}</b><br><small>{html.escape(r)}</small></a>' for r, t in groups[k])
    sections += f"<h2>{html.escape(names.get(k, 'Research notes: ' + k.split('/')[-1]))}</h2><div class='cards'>{cards}</div>"
(out / "index.html").write_text(f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Goethe A2 exam preparation</title>
<style>{CSS}</style></head><body><main style="margin:0 auto">
<h1>Goethe A2 exam preparation</h1><p>Goethe-Zentrum Kathmandu · exam end of January 2027</p>{sections}</main></body></html>""", encoding="utf-8")
print(len(pages), "pages")
