// The people of the story and the places where they meet, drawn in the style of Scene.tsx.
import type { Place } from "@/data/lessons";

type Look = { skin: string; hair: string; top: string; collar: string; style: "short" | "long" | "bob" | "tail" | "beard" };
const LOOKS: Record<string, Look> = {
  Anil: { skin: "#c98d5e", hair: "#231a17", top: "#2f7f6b", collar: "#f4ecd8", style: "short" },
  Maya: { skin: "#d39a6b", hair: "#2b1b18", top: "#f0a92e", collar: "#c9412f", style: "long" },
  "Frau Berger": { skin: "#f0c8a4", hair: "#a9aeb0", top: "#3f6f9c", collar: "#ffffff", style: "bob" },
  Lena: { skin: "#f3cfae", hair: "#d8a13c", top: "#c9553f", collar: "#fbe8d3", style: "tail" },
  Paul: { skin: "#eec2a0", hair: "#8a4a2b", top: "#5c6b8a", collar: "#e9edf5", style: "beard" },
  "Dr. Klein": { skin: "#b97c50", hair: "#33211c", top: "#ffffff", collar: "#7fb0c4", style: "tail" },
};

/** Head and shoulders in a box of 100 by 110. */
function Figure({ who, talking }: { who: string; talking: boolean }) {
  const l = LOOKS[who] ?? LOOKS.Anil;
  return (
    <g>
      {l.style === "long" && <path d="M22 44C20 12 80 12 78 44L82 88H18Z" fill={l.hair} />}
      {l.style === "bob" && <path d="M22 44C20 12 80 12 78 44L79 64H21Z" fill={l.hair} />}
      {l.style === "tail" && <path d="M70 26C92 26 92 58 84 72 78 62 78 46 70 40Z" fill={l.hair} />}
      <path d="M6 110C8 86 24 78 40 76H60C76 78 92 86 94 110Z" fill={l.top} />
      <path d="M41 60H59V76C59 86 41 86 41 76Z" fill={l.skin} /><path d="M41 72Q50 80 59 72V76Q50 86 41 76Z" fill="#000" opacity=".12" />
      <path d="M36 77 50 94 64 77 58 74Q50 84 42 74Z" fill={l.collar} />
      <ellipse cx="50" cy="44" rx="22" ry="25" fill={l.skin} />
      {l.style === "beard" && <path d="M28 46C29 76 71 76 72 46 66 58 62 56 50 56S34 58 28 46Z" fill={l.hair} />}
      <path d={l.style === "short" || l.style === "beard" ? "M27 42C22 12 78 10 73 42 70 32 64 28 52 28 40 30 32 30 27 42Z" : l.style === "bob" ? "M26 48C22 12 78 12 74 48 72 34 62 30 44 27 40 34 30 36 26 48Z" : "M27 44C22 12 78 12 73 44 70 32 60 28 50 22 42 30 30 32 27 44Z"} fill={l.hair} />
      <circle cx="41" cy="45" r="2.6" fill="#231a17" /><circle cx="59" cy="45" r="2.6" fill="#231a17" />
      {l.style === "bob" && <path d="M34 45a7 7 0 1 0 14 0 7 7 0 1 0-14 0M52 45a7 7 0 1 0 14 0 7 7 0 1 0-14 0M48 44h4" fill="none" stroke="#3a3f42" strokeWidth="1.8" />}
      {talking ? <ellipse cx="50" cy="58" rx="5.5" ry="4.5" fill="#7a2b22" /> : <path d="M43 56.5Q50 62.5 57 56.5" fill="none" stroke="#7a2b22" strokeWidth="2.2" strokeLinecap="round" />}
    </g>
  );
}

const BACK: Record<string, string> = { Anil: "#cfe6dd", Maya: "#fbe3b5", "Frau Berger": "#cfdfee", Lena: "#f6d6cc", Paul: "#d9deea", "Dr. Klein": "#cfe3e6" };
export function Face({ who, className = "h-12 w-12" }: { who: string; className?: string }) {
  return <svg viewBox="4 10 92 92" className={`shrink-0 rounded-full ${className}`} style={{ background: BACK[who] }} aria-hidden><Figure who={who} talking={false} /></svg>;
}

function Backdrop({ place }: { place: Place }) {
  if (place === "class") return <>
    <rect width="640" height="300" fill="#f3e2bd" /><rect x="170" y="34" width="300" height="140" rx="6" fill="#8a5a3b" /><rect x="180" y="44" width="280" height="120" fill="#1f5748" />
    <text x="320" y="98" textAnchor="middle" fontSize="38" fontWeight="600" fill="#f7f7f2" fontFamily="var(--font-serif)">Deutsch A1</text><path d="M236 122H404M262 140H378" stroke="#f7f7f2" strokeWidth="3" opacity=".5" />
    <rect x="40" y="52" width="86" height="96" fill="#bfe0e8" stroke="#fff" strokeWidth="7" /><path d="M44 144 74 92 92 118 104 104 122 144Z" fill="#7fb0c4" /><path d="M83 52V148" stroke="#fff" strokeWidth="5" />
    <rect x="520" y="60" width="76" height="8" fill="#8a5a3b" /><path d="M528 28h12v32h-12z" fill="#c9553f" /><path d="M542 34h10v26h-10z" fill="#3f6f9c" /><path d="M554 24h13v36h-13z" fill="#f0a92e" /><path d="M570 32h11v28h-11z" fill="#2f7f6b" />
  </>;
  if (place === "tea") return <>
    <rect width="640" height="300" fill="#f7d9a8" /><rect x="150" y="26" width="340" height="160" fill="#bfe0e8" stroke="#8a4f33" strokeWidth="10" /><path d="M156 182 230 90 272 132 332 58 398 134 428 110 484 182Z" fill="#7fb0c4" /><path d="M332 58 356 86 342 82 330 98 318 82 306 90ZM230 90 247 107 236 106 228 116 218 104Z" fill="#fff" /><path d="M320 28V182" stroke="#8a4f33" strokeWidth="7" />
    {[70, 570].map((x) => <g key={x}><path d={`M${x} 0V44`} stroke="#8a4f33" strokeWidth="3" /><path d={`M${x - 26} 72 ${x - 12} 44H${x + 12}L${x + 26} 72Z`} fill="#c9412f" /><circle cx={x} cy="75" r="8" fill="#fff3c4" /></g>)}
  </>;
  if (place === "office") return <>
    <rect width="640" height="300" fill="#d5e4e6" /><rect x="200" y="30" width="240" height="140" fill="#b9ced2" />{[0, 1, 2].map((r) => <g key={r}><rect x="200" y={70 + r * 46} width="240" height="6" fill="#7f999e" />{[0, 1, 2, 3, 4, 5, 6].map((k) => <rect key={k} x={210 + k * 32} y={36 + r * 46} width="22" height="34" fill={["#c9553f", "#3f6f9c", "#f0a92e", "#2f7f6b"][(k + r) % 4]} />)}</g>)}
    <circle cx="106" cy="76" r="34" fill="#fff" stroke="#12312c" strokeWidth="6" /><path d="M106 76V54M106 76H122" stroke="#12312c" strokeWidth="5" strokeLinecap="round" />
    <rect x="502" y="44" width="92" height="64" rx="4" fill="#ffd84a" /><rect x="508" y="50" width="80" height="52" rx="2" fill="none" stroke="#12312c" strokeWidth="3" /><text x="548" y="84" textAnchor="middle" fontSize="22" fontWeight="700" fill="#12312c" fontFamily="var(--font-title)">Büro</text>
  </>;
  if (place === "market") return <>
    <rect width="640" height="300" fill="#cfe8ee" /><path d="M0 150 96 84 170 140 262 66 372 146 470 92 640 160V300H0Z" fill="#8fbccb" /><rect y="226" width="640" height="74" fill="#d9b98a" />
    <path d="M128 60V262M512 60V262" stroke="#8a5a3b" strokeWidth="8" />{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <path key={k} d={`M${112 + k * 52} 30h52v50q-26 22-52 0z`} fill={k % 2 ? "#fff6e0" : "#c9412f"} />)}
    <rect x="120" y="170" width="400" height="12" fill="#8a5a3b" />{["#d9402f", "#f2c230", "#6fa53a", "#c78f4e"].map((f, k) => <g key={f}>{[0, 1, 2, 3, 4].map((j) => <circle key={j} cx={150 + k * 94 + (j % 3) * 22 + (j > 2 ? 11 : 0)} cy={j > 2 ? 140 : 158} r="11" fill={f} />)}<path d={`M${134 + k * 94} 160h78l-7 22h-64z`} fill="#a9703f" /></g>)}
  </>;
  if (place === "shop") return <>
    <rect width="640" height="300" fill="#e6efe4" /><rect y="238" width="640" height="62" fill="#c3cfc0" />
    <rect x="36" y="40" width="250" height="198" fill="#7f999e" /><rect x="46" y="50" width="230" height="188" fill="#f6f3e8" />{[0, 1, 2].map((r) => <g key={r}><rect x="46" y={104 + r * 58} width="230" height="7" fill="#7f999e" />{[0, 1, 2, 3, 4, 5, 6].map((k) => (r === 1 ? <path key={k} d={`M${56 + k * 31} 162v-26l6-8v-9h8v9l6 8v26z`} fill={["#3f6f9c", "#2f7f6b", "#c9553f"][k % 3]} /> : <rect key={k} x={54 + k * 31} y={(k % 2 ? 70 : 64) + r * 58} width="25" height={k % 2 ? 34 : 40} fill={["#f0a92e", "#c9412f", "#2f7f6b", "#5c6b8a"][(k + r) % 4]} />))}</g>)}
    <path d="M356 62H604M366 62V238M594 62V238" stroke="#7f999e" strokeWidth="7" strokeLinecap="round" />{["#3f6f9c", "#ffffff", "#c9412f", "#231a17"].map((f, k) => <g key={f}><path d={`M${405 + k * 50} 62v14`} stroke="#5d6f7a" strokeWidth="3" /><path d={`M${391 + k * 50} 78h28l12 16-10 9-3-4v50h-26v-50l-3 4-10-9z`} fill={f} /></g>)}
  </>;
  if (place === "street") return <>
    <rect width="640" height="300" fill="#cfe8ee" /><rect y="232" width="640" height="68" fill="#aab4b5" /><rect y="226" width="640" height="10" fill="#e7e2d6" />
    {[["#f0d9a0", "#ffd84a", "Post"], ["#e9b8a2", "#c9412f", "Apotheke"], ["#cddbc3", "#3f6f9c", "Bank"], ["#f3e2bd", "#2f7f6b", "Hotel"]].map(([wall, sign, name], k) => { const x = k * 160; return <g key={name}>
      <rect x={x} y={54 + (k % 2) * 16} width="160" height="180" fill={wall} /><path d={`M${x - 4} ${54 + (k % 2) * 16}L${x + 80} ${12 + (k % 2) * 16} ${x + 164} ${54 + (k % 2) * 16}Z`} fill="#8a4f33" />
      {[22, 66, 110].map((w) => <rect key={w} x={x + w} y="82" width="28" height="36" fill="#7fb0c4" stroke="#fff" strokeWidth="4" />)}
      <rect x={x + 16} y="132" width="128" height="26" rx="4" fill={sign} /><text x={x + 80} y="151" textAnchor="middle" fontSize="18" fontWeight="700" fill={k ? "#fff" : "#12312c"} fontFamily="var(--font-title)">{name}</text>
      <rect x={x + 18} y="168" width="70" height="46" fill="#bfe0e8" stroke="#fff" strokeWidth="4" /><rect x={x + 104} y="168" width="36" height="58" fill="#5b2f2b" /></g>; })}
    <path d="M320 236V96" stroke="#12312c" strokeWidth="7" /><rect x="306" y="60" width="28" height="66" rx="8" fill="#12312c" />{["#c9412f", "#f0a92e", "#2f7f6b"].map((f, k) => <circle key={f} cx="320" cy={74 + k * 19} r="7" fill={f} />)}
  </>;
  if (place === "station") return <>
    <rect width="640" height="300" fill="#d5e4e6" /><path d="M0 46Q320-26 640 46V0H0Z" fill="#5d6f7a" />{[60, 220, 420, 580].map((x) => <path key={x} d={`M${x} 28V244`} stroke="#7f999e" strokeWidth="8" />)}
    <rect x="0" y="112" width="560" height="106" fill="#c9412f" /><path d="M560 112q62 14 76 106h-76z" fill="#c9412f" /><path d="M0 196H630" stroke="#fff" strokeWidth="8" /><path d="M574 128q30 12 40 44h-40z" fill="#bfe0e8" />
    {[20, 104, 246, 330, 446].map((x) => <rect key={x} x={x} y="130" width="64" height="38" rx="5" fill="#bfe0e8" />)}<rect x="186" y="126" width="44" height="90" fill="#e9edf0" stroke="#8a2c20" strokeWidth="3" />
    <rect x="228" y="42" width="184" height="42" rx="5" fill="#3f6f9c" /><text x="320" y="71" textAnchor="middle" fontSize="25" fontWeight="700" fill="#fff" fontFamily="var(--font-title)">Bahnhof</text><circle cx="500" cy="66" r="26" fill="#fff" stroke="#12312c" strokeWidth="5" /><path d="M500 66V50M500 66H512" stroke="#12312c" strokeWidth="4" strokeLinecap="round" />
    <rect y="218" width="640" height="14" fill="#4a5a60" /><rect y="232" width="640" height="68" fill="#c3cfc0" /><path d="M0 240H640" stroke="#fff" strokeWidth="5" />
  </>;
  if (place === "doctor") return <>
    <rect width="640" height="300" fill="#dcebec" /><rect y="244" width="640" height="56" fill="#b9ced2" /><rect x="36" y="38" width="112" height="150" rx="4" fill="#fff" stroke="#7f999e" strokeWidth="5" />{["E", "F P", "T O Z", "L P E D"].map((x, k) => <text key={x} x="92" y={76 + k * 30} textAnchor="middle" fontSize={34 - k * 6} fontWeight="700" fill="#12312c" fontFamily="var(--font-title)">{x}</text>)}
    <rect x="214" y="150" width="212" height="20" rx="8" fill="#3f6f9c" /><rect x="214" y="136" width="54" height="20" rx="8" fill="#fff" /><path d="M232 170V244M408 170V244" stroke="#7f999e" strokeWidth="8" />
    <rect x="282" y="34" width="76" height="76" rx="12" fill="#c9412f" /><path d="M320 50V94M298 72H342" stroke="#fff" strokeWidth="14" />
    <rect x="486" y="40" width="120" height="96" fill="#fff" stroke="#7f999e" strokeWidth="5" /><path d="M486 88H606" stroke="#7f999e" strokeWidth="4" />{["#c9553f", "#2f7f6b", "#f0a92e", "#3f6f9c", "#2f7f6b", "#c9553f"].map((f, k) => <rect key={k} x={500 + (k % 3) * 34} y={k < 3 ? 56 : 102} width="22" height="30" rx="4" fill={f} />)}
  </>;
  if (place === "lake") return <>
    <rect width="640" height="300" fill="#bfe0e8" /><circle cx="536" cy="52" r="26" fill="#ffd84a" /><path d="M0 176 92 92 156 138 250 60 318 20 392 96 452 74 548 142 640 110V190H0Z" fill="#7fb0c4" /><path d="M318 20 352 55 334 50 320 68 304 50 284 60ZM92 92 112 107 98 107 88 118 74 108Z" fill="#fff" />
    <path d="M0 178Q80 140 170 170T360 168 520 164 640 172V200H0Z" fill="#2f7f6b" /><rect y="194" width="640" height="106" fill="#4f93ae" /><path d="M40 222H130M250 214H372M470 232H590M180 262H280M400 268H470" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".45" />
    <path d="M268 226H372L352 250H288Z" fill="#c9412f" /><path d="M320 226V166" stroke="#5b2f2b" strokeWidth="5" /><path d="M325 170Q366 192 362 218H325Z" fill="#fff6e0" />
  </>;
  if (place === "home") return <>
    <rect width="640" height="300" fill="#ecd9c6" /><rect y="196" width="640" height="104" fill="#a9674a" />
    {[[226, 34, 92, 74], [334, 34, 80, 100], [226, 122, 92, 56]].map(([x, y, w, h], k) => <g key={k}><rect x={x} y={y} width={w} height={h} fill="#fff" stroke="#8a4f33" strokeWidth="6" />{[0.32, 0.68].map((m, j) => <g key={m} fill={["#2f7f6b", "#c9412f", "#3f6f9c", "#f0a92e"][(k + j) % 4]}><path d={`M${x + w * m - 13} ${y + h - 4}q13-30 26 0z`} /><circle cx={x + w * m} cy={y + h - 27} r="8" fill="#c98d5e" /></g>)}</g>)}
    <rect x="40" y="48" width="104" height="96" fill="#bfe0e8" stroke="#8a4f33" strokeWidth="7" /><path d="M44 140 78 88 98 116 112 100 140 140Z" fill="#7fb0c4" /><path d="M30 40H70Q66 100 34 150H30ZM154 40H114Q118 100 150 150H154Z" fill="#c9412f" />
    <path d="M556 196V92" stroke="#8a4f33" strokeWidth="6" /><path d="M526 96 540 50H572L586 96Z" fill="#ffd84a" />
  </>;
  return <>
    <rect width="640" height="300" fill="#1b3450" /><circle cx="520" cy="58" r="28" fill="#f3ecd2" /><path d="M0 190 110 90 180 150 270 70 380 170 460 120 640 210V300H0Z" fill="#2c4f68" />
    {[[30, 110, 96], [140, 130, 80], [232, 96, 70], [312, 124, 88], [410, 104, 78], [498, 128, 100]].map(([x, y, w], k) => <g key={x}><path d={`M${x} ${y + 60}h${w}v140h-${w}z`} fill={k % 2 ? "#5d6f7a" : "#6f6a66"} /><path d={`M${x - 6} ${y + 60}l${w / 2 + 6}-44 ${w / 2 + 6} 44z`} fill="#5b2f2b" /><path d={`M${x + 14} ${y + 76}h16v20h-16zM${x + w - 30} ${y + 76}h16v20h-16z`} fill="#ffd36b" /></g>)}
    <path d="M320 300V96" stroke="#0d1f30" strokeWidth="6" /><path d="M306 96h28l-5-24h-18z" fill="#ffe7a0" />
  </>;
}

/** Two people in a place. The one who speaks stands closer and has a bubble with sound waves. */
export function Meeting({ place, left, right, now, className = "" }: { place: Place; left: string; right: string; now: string | null; className?: string }) {
  const person = (who: string, side: "left" | "right") => {
    const on = now === who, x = side === "left" ? 92 : 388;
    return <g key={side} style={{ transform: `translate(${x}px, ${on ? 104 : 120}px) scale(1.72)`, transition: "transform 260ms var(--ease-out)" }}><Figure who={who} talking={on} /></g>;
  };
  return (
    <div className={`relative overflow-hidden rounded-xl ${className}`} aria-hidden>
      <svg viewBox="0 0 640 300" className="block w-full">
        <Backdrop place={place} />{person(left, "left")}{person(right, "right")}
        {place === "tea" && <><rect y="272" width="640" height="28" fill="#8a4f33" />{[250, 352].map((x) => <path key={x} d={`M${x} 248h38v14q0 12-12 12h-14q-12 0-12-12zM${x + 38} 252q12 0 12 7t-13 7`} fill="#fff" stroke="#c9b79a" strokeWidth="2" />)}</>}
        {place === "office" && <rect y="266" width="640" height="34" fill="#8a5a3b" />}
        {place === "class" && <rect y="276" width="640" height="24" fill="#b98256" />}
      </svg>
      {now && <span key={now} className={`rise absolute top-[8%] flex h-10 items-center gap-1 rounded-xl bg-white px-4 text-on-mark sm:h-12 ${now === left ? "left-[30%] rounded-bl-md" : "right-[30%] rounded-br-md"}`}>{[0, 1, 2, 3, 4].map((k) => <span key={k} className="wave h-5 w-1 rounded-full bg-current" style={{ animationDelay: `${k * 110}ms` }} />)}</span>}
      <Name side="left" who={left} on={now === left} /><Name side="right" who={right} on={now === right} />
    </div>
  );
}
const Name = ({ side, who, on }: { side: "left" | "right"; who: string; on: boolean }) => <span className={`absolute bottom-2 rounded-md px-2 py-0.5 text-sm font-semibold ${side === "left" ? "left-2" : "right-2"} ${on ? "bg-mark text-on-mark" : "bg-white/90 text-on-mark"}`}>{who}</span>;
