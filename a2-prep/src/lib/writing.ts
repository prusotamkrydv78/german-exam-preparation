import type { Stage } from "@/data/course";

type Task = Pick<Stage["write"], "kind" | "sample" | "len">;
export type Hint = { id: "length" | "greeting" | "closing" | "register"; ok: boolean; text: string };
export const countWords = (t: string) => t.trim().split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
export const LENGTH = { SMS: [20, 30], "E-Mail": [30, 40] } as const;
export const lengthOf = (w: Pick<Stage["write"], "kind" | "len">): readonly [number, number] => w.len ?? LENGTH[w.kind];

const words = (t: string, list: string) => [...t.matchAll(new RegExp(`(?<!\\p{L})(?:${list})(?!\\p{L})`, "gu"))];
const DU = "[Dd]u|[Dd]ich|[Dd]ir|[Dd]ein(?:e[mnrs]?)?|[Ee]uch|[Ee]uer|[Ee]ure[mnrs]?";
/** Sie, Ihnen, Ihr for the reader. At the start of a sentence "Sie" can also mean she or they, so it does not count there. */
const formal = (t: string) => words(t, "Sie|Ihnen|Ihre?[mnrs]?").filter((m) => { const before = t.slice(0, m.index).trimEnd(); return before && !/[.!?:\n]$/.test(before) && !/\n\s*$/.test(t.slice(0, m.index)); });
export const isFormal = (sample: string) => /^Sehr geehrte/.test(sample) || formal(sample).length > 0;

/** What a program can see for sure in a short text. It can't judge the grammar or the three points. */
export function checkWriting(text: string, { kind, sample, len }: Task): Hint[] {
  const t = text.trim(), n = countWords(t), [from, to] = lengthOf({ kind, len }), polite = isFormal(sample);
  const du = words(t, DU), sie = formal(t);
  const end = t.split(/\s+/).slice(-9).join(" ");
  const greets = /^(hallo|hi|hey|liebe[rs]?|sehr geehrte[rs]?|guten (tag|morgen|abend))(?!\p{L})/iu.test(t);
  return [
    n < from / 2 && !len ? { id: "length", ok: false, text: `Only ${n} words. Under ${from / 2} words this text gets 0 points` }
      : n < from ? { id: "length", ok: false, text: `${n} words. Write ${from - n} more` }
        : { id: "length", ok: true, text: n > to * 1.5 ? `${n} words. That is long: ${from} to ${to} are enough` : `${n} words, long enough` },
    { id: "greeting", ok: greets, text: greets ? "Greeting at the start" : `Start with a greeting: ${polite ? "Sehr geehrte Frau …, or Sehr geehrte Damen und Herren," : "Hallo …, or Liebe …,"}` },
    ((ok) => ({ id: "closing" as const, ok, text: ok ? "Goodbye at the end" : `End with a goodbye and your name: ${polite ? "Mit freundlichen Grüßen" : "Viele Grüße or Bis bald"}` }))(
      /(?<!\p{L})(grüße|grüßen|gruß|bis (bald|später|dann|morgen|gleich|nachher|heute (abend|nachmittag)|\p{L}+tag)|tschüss|danke?|deine?)(?!\p{L})/iu.test(end)),
    polite
      ? { id: "register", ok: !du.length, text: du.length ? `You wrote “${du[0][0]}”. Use Sie for this person` : "Polite: no du" }
      : { id: "register", ok: !sie.length, text: sie.length ? `You wrote “${sie[0][0]}”. Use du for this person` : "Friendly: no Sie" },
  ];
}
