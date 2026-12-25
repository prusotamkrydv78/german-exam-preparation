import type { Word } from "@/data/vocab";

// Text colour for a word, by grammatical gender.
export function genderText(w: Word) {
  switch (w.art) {
    case "der":
      return "text-der";
    case "die":
      return "text-die";
    case "das":
      return "text-das";
    case "pl":
      return "text-pl";
    default:
      return "text-ink";
  }
}

export function genderBorder(w: Word) {
  switch (w.art) {
    case "der":
      return "border-der";
    case "die":
      return "border-die";
    case "das":
      return "border-das";
    case "pl":
      return "border-pl";
    default:
      return "border-line";
  }
}
