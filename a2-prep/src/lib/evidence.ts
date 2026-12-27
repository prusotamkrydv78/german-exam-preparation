// The explanations quote the text. Find those quotes so we can highlight them.
export function evidence(explain: string, text: string): string[] {
  return [...explain.matchAll(/"([^"]+)"/g)]
    .flatMap((m) => m[1].split("…"))
    .map((s) => s.trim().replace(/[.,:;]$/, ""))
    .filter((s) => s.length > 5 && text.includes(s));
}
