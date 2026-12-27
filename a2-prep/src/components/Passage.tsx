import type { Gloss, Passage as PassageT } from "@/data/lesen";

type Props = {
  passage: PassageT;
  marks: string[]; // text to highlight as evidence
  markAd?: string; // ad to highlight as evidence
  glossary: Gloss[]; // tappable words ([] = help is off)
  onWord: (g: Gloss) => void;
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const stem = (g: Gloss) => g.de.replace(/\(.*?\)/g, "").replace(/^(der|die|das|sich) /, "").trim();

export function Text({ children, marks, glossary, onWord }: { children: string } & Pick<Props, "marks" | "glossary" | "onWord">) {
  const gloss = (text: string, key: string) => {
    if (!glossary.length) return text;
    // allow endings: Mitarbeiter → Mitarbeitern
    const re = new RegExp(`(?<!\\p{L})((?:${glossary.map((g) => escape(stem(g))).join("|")})\\p{L}{0,2})(?!\\p{L})`, "giu");
    return text.split(re).map((part, i) => {
      if (i % 2 === 0) return part;
      const g = glossary.find((x) => part.toLowerCase().startsWith(stem(x).toLowerCase()));
      return g ? (
        <button key={key + i} type="button" onClick={() => onWord(g)} className="cursor-help underline decoration-muted decoration-dotted decoration-2 underline-offset-4 hover:bg-tint">{part}</button>
      ) : part;
    });
  };
  if (!marks.length) return <>{gloss(children, "g")}</>;
  const re = new RegExp(`(${marks.map(escape).join("|")})`, "g");
  return (
    <>
      {children.split(re).map((part, i) =>
        i % 2 ? <mark key={i} className="rounded-sm bg-mark box-decoration-clone px-0.5 text-[#1b1b1a]">{part}</mark> : <span key={i}>{gloss(part, String(i))}</span>,
      )}
    </>
  );
}

export default function Passage({ passage, markAd, ...t }: Props) {
  const prose = "max-w-[62ch] font-serif text-[18px] leading-[1.7]";
  switch (passage.kind) {
    case "article":
      return (
        <article lang="de" className={prose}>
          <h2 className="mb-4 text-2xl font-semibold leading-snug"><Text {...t}>{passage.headline}</Text></h2>
          {passage.paragraphs.map((p, i) => <p key={i} className="mb-4 last:mb-0"><Text {...t}>{p}</Text></p>)}
        </article>
      );
    case "email":
      return (
        <article lang="de">
          <dl className="mb-5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 border-b border-line pb-4 text-[15px]">
            <dt className="text-muted">Von</dt><dd>{passage.from}</dd>
            <dt className="text-muted">Betreff</dt><dd className="font-medium">{passage.subject}</dd>
          </dl>
          <div className={prose}>
            {passage.paragraphs.map((p, i) => <p key={i} className="mb-4 whitespace-pre-line last:mb-0"><Text {...t}>{p}</Text></p>)}
          </div>
        </article>
      );
    case "directory":
      return (
        <div lang="de">
          <h2 className="mb-3 font-serif text-2xl font-semibold">{passage.title}</h2>
          <dl className="divide-y divide-line border-y border-line">
            {passage.floors.map((f) => (
              <div key={f.floor} className="grid grid-cols-[6.5rem_1fr] gap-3 py-3 sm:grid-cols-[8rem_1fr]">
                <dt className="font-medium">{f.floor}</dt>
                <dd className="font-serif text-[17px] leading-relaxed">{f.items.map((it) => <p key={it}><Text {...t}>{it}</Text></p>)}</dd>
              </div>
            ))}
          </dl>
        </div>
      );
    case "notices":
      return (
        <div lang="de" className="space-y-6">
          {passage.groups.map((g) => (
            <section key={g.label}>
              <h2 className="mb-2 text-sm font-medium text-muted">{g.label}</h2>
              <div className={`grid gap-3 ${g.items.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {g.items.map((x) => (
                  <div key={x.title} className="rounded-xl border border-line p-4">
                    <h3 className="flex items-center gap-2.5 font-medium">{x.key && <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-tint">{x.key}</span>}{x.title}</h3>
                    <p className="mt-2 whitespace-pre-line font-serif text-[17px] leading-relaxed"><Text {...t}>{x.body}</Text></p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      );
    case "ads":
      return (
        <div lang="de" className="grid gap-3 xl:grid-cols-2">
          {passage.ads.map((ad) => {
            const on = ad.key === markAd;
            return (
              <div key={ad.key} data-evidence={on || undefined} className={`rounded-xl border p-4 ${on ? "border-ink bg-mark-soft" : "border-line"}`}>
                <h3 className="flex items-center gap-2.5 font-medium">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${on ? "bg-mark text-[#1b1b1a]" : "bg-tint"}`}>{ad.key}</span>
                  {ad.title}
                </h3>
                <p className="mt-2 font-serif text-[17px] leading-relaxed"><Text {...t}>{ad.body}</Text></p>
              </div>
            );
          })}
        </div>
      );
  }
}
