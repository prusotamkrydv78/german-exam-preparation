// Shows a correction word by word: what stays, what goes, what is new.
export type Part = { k: "same" | "add" | "del"; t: string };
export function diffWords(a: string, b: string): Part[] {
  const x = a.split(/(\s+)/).filter(Boolean), y = b.split(/(\s+)/).filter(Boolean);
  const n = x.length, m = y.length;
  if (n * m > 1_000_000) return [{ k: "add", t: b }];
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: Part[] = [];
  const put = (k: Part["k"], t: string) => { const l = out[out.length - 1]; if (l?.k === k) l.t += t; else out.push({ k, t }); };
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && x[i] === y[j]) { put("same", x[i]); i++; j++; }
    else if (i < n && (j >= m || L[i + 1][j] >= L[i][j + 1])) put("del", x[i++]);
    else put("add", y[j++]);
  }
  // a struck-out word and its new word need a gap between them
  return out.flatMap((p, k): Part[] => (p.k === "add" && out[k - 1]?.k === "del" ? [{ k: "same", t: " " }, p] : [p]));
}
