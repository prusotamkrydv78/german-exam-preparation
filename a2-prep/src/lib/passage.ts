import type { Passage as PassageT } from "@/data/lesen";

// All plain text of a passage, used to find the quoted evidence.
export function passageText(p: PassageT): string {
  switch (p.kind) {
    case "article": return [p.headline, ...p.paragraphs].join("\n");
    case "email": return p.paragraphs.join("\n");
    case "directory": return p.floors.flatMap((f) => [f.floor, ...f.items]).join("\n");
    case "notices": return p.groups.flatMap((g) => g.items.map((x) => x.body)).join("\n");
    case "ads": return p.ads.flatMap((a) => [a.title, a.body]).join("\n");
  }
}
