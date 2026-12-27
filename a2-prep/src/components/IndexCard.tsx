import type { Word } from "@/data/vocab";

export const genderText = (w: Word) =>
  ({ der: "text-der", die: "text-die", das: "text-das", pl: "text-pl" })[w.art] ?? "text-ink";
