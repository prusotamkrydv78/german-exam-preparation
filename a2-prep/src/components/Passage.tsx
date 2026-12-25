import type { Passage as PassageT } from "@/data/lesen";

export default function Passage({ passage }: { passage: PassageT }) {
  switch (passage.kind) {
    case "article":
      return (
        <article className="font-serif text-[1.075rem] leading-[1.8]">
          <h2 className="font-sans text-2xl font-semibold tracking-tight leading-snug mb-4">
            {passage.headline}
          </h2>
          {passage.paragraphs.map((p, i) => (
            <p key={i} className="mb-4">{p}</p>
          ))}
        </article>
      );

    case "email":
      return (
        <article>
          <div className="mb-5 border-b border-line pb-4 text-sm">
            <p><span className="text-muted">From:</span> {passage.from}</p>
            <p><span className="text-muted">Subject:</span> {passage.subject}</p>
          </div>
          <div className="font-serif text-[1.075rem] leading-[1.8]">
            {passage.paragraphs.map((p, i) => (
              <p key={i} className="mb-4 whitespace-pre-line">{p}</p>
            ))}
          </div>
        </article>
      );

    case "directory":
      return (
        <div>
          <h2 className="text-xl font-semibold tracking-tight mb-4">{passage.title}</h2>
          <div className="divide-y divide-line rounded-lg border border-line">
            {passage.floors.map((f) => (
              <div key={f.floor} className="grid grid-cols-[7.5rem_1fr] gap-4 p-3.5">
                <p className="font-semibold text-sm pt-0.5">{f.floor}</p>
                <ul className="text-[0.95rem] leading-relaxed">
                  {f.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      );

    case "ads":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {passage.ads.map((ad) => (
            <div key={ad.key} className="rounded-lg border border-line p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-paper text-xs font-semibold">
                  {ad.key}
                </span>
                <h3 className="font-semibold">{ad.title}</h3>
              </div>
              <p className="mt-2 font-serif leading-relaxed">{ad.body}</p>
            </div>
          ))}
        </div>
      );
  }
}
