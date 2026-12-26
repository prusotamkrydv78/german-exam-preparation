// The core words: the most useful ones, each with a Nepali meaning and one sentence.
import { CORE } from "./core.generated";

export type Core = { ne: string; de: string; checked: 0 | 1 | 2 | 3 };
export const isCore = (id: string) => id in CORE;
export function core(id: string): Core | null {
  const c = CORE[id];
  return c ? { ne: c[0], de: c[1], checked: (c[2] ?? 0) as Core["checked"] } : null;
}
/** "Ich brauche *einen Stuhl*." → ["Ich brauche ", "einen Stuhl", "."]: odd parts are the word. */
export const parts = (de: string) => de.split("*");
export const plain = (de: string) => de.replace(/\*/g, "");
export const CORE_COUNT = Object.keys(CORE).length;
export const CHECKED_COUNT = Object.values(CORE).filter((c) => c[2] === 3).length;
