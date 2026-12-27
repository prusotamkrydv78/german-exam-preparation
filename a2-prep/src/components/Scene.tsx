// The picture of the product: from Kathmandu to Germany, with a train that stands where the student is.
// Everything is drawn here, so it needs no image files, works offline and has a night version (colours in globals.css).
const c = (name: string) => `var(--scene-${name})`;
const FLAGS = ["#2f6fb5", "#f7f7f2", "#d8402f", "#2f8f5b", "#ffd84a"]; // always in this order: sky, air, fire, water, earth

// A rope between the stupa and the church, with a flag every few steps
const rope = (t: number): [number, number] => {
  const a = (1 - t) ** 2, b = 2 * (1 - t) * t, d = t * t;
  return [Math.round((a * 480 + b * 800 + d * 1133) * 10) / 10, Math.round((a * 212 + b * 292 + d * 168) * 10) / 10];
};
const flags = Array.from({ length: 30 }, (_, i) => ({ at: rope((i + 1) / 31), color: FLAGS[i % 5] }));

function House({ x, w, h, wall }: { x: number; w: number; h: number; wall: string }) {
  const top = 352 - h, mid = x + w / 2;
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={c(wall)} />
      <path d={`M${x - 4} ${top} L${mid} ${top - w * 0.72} L${x + w + 4} ${top}Z`} fill={c("roof")} />
      <path d={`M${x} ${top + 22}H${x + w}M${mid} ${top}V${top + 22}M${x} ${top}L${mid} ${top + 22}M${x + w} ${top}L${mid} ${top + 22}`} stroke={c("timber")} strokeWidth="2.5" fill="none" />
      <path d={`M${x + 9} ${top + 30}h9v12h-9zM${x + w - 18} ${top + 30}h9v12h-9z`} fill={c("window")} />
    </g>
  );
}

export function Landscape({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" className={`block w-full ${className}`} aria-hidden>
      <circle cx="880" cy="120" r="46" fill={c("sun")} />
      <path d="M0 300 90 210 170 250 290 120 400 230 470 170 600 60 720 190 790 140 930 260 1050 228 1200 285 1360 250 1600 300V420H0Z" fill={c("peak")} />
      <path d="M600 60 720 190 760 330H640L612 136ZM290 120 400 230 420 330H320L294 180ZM790 140 930 260 960 330H830L788 176Z" fill={c("shade")} />
      <path d="M600 60 653 118 632 108 612 138 590 110 566 126 531 118ZM290 120 335 165 312 158 294 182 276 160 248 165ZM790 140 819 165 800 160 788 178 774 162 755 165Z" fill={c("snow")} />
      <path d="M0 318C150 250 300 300 450 290S760 252 900 300 1250 330 1600 262V420H0Z" fill={c("hill")} />
      {/* Boudhanath */}
      <path d="M480 206 466 258H494Z" fill={c("gold")} />
      <rect x="465" y="256" width="30" height="20" fill={c("gold")} />
      <path d="M471 266h6M483 266h6" stroke={c("timber")} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M424 324A56 50 0 0 1 536 324Z" fill={c("white")} />
      <path d="M408 322H552V338H408ZM394 338H566V360H394Z" fill={c("wall")} />
      {/* A pagoda from Bhaktapur */}
      <path d="M622 300H672V360H622ZM632 264H662V288H632ZM639 232H655V252H639Z" fill={c("brick")} />
      <path d="M600 304 624 282H670L694 304ZM615 268 634 248H660L679 268ZM625 237 647 206 669 237Z" fill={c("roof")} />
      {/* A German town */}
      <path d="M1336 352V150" stroke={c("white")} strokeWidth="7" /><path d="M1336 150V104" stroke={c("roof")} strokeWidth="3" />
      <circle cx="1336" cy="164" r="17" fill={c("white")} /><path d="M1319 164H1353" stroke={c("timber")} strokeWidth="4" />
      <House x={1008} w={54} h={54} wall="wall" /><House x={1062} w={48} h={74} wall="white" />
      <rect x="1118" y="230" width="32" height="125" fill={c("wall")} /><path d="M1111 232 1134 158 1157 232Z" fill={c("pine")} /><circle cx="1134" cy="254" r="7" fill={c("white")} />
      <House x={1158} w={56} h={58} wall="white" /><House x={1214} w={50} h={80} wall="wall" /><House x={1268} w={46} h={52} wall="white" /><House x={1372} w={54} h={62} wall="wall" /><House x={1428} w={46} h={46} wall="white" />
      <path d="M480 212Q800 292 1133 168" stroke={c("timber")} strokeWidth="1.5" fill="none" />
      {flags.map((f, i) => <path key={i} d={`M${f.at[0] - 8} ${f.at[1]}h16v17h-16z`} fill={f.color} />)}
      <path d="M0 362C300 326 600 352 900 344S1400 332 1600 346V421H0Z" fill={c("field")} />
      {[60, 150, 236, 330, 740, 800, 858, 930, 1500, 1556].map((x, i) => <path key={x} d={`M${x} 366l${13 + (i % 3) * 3}-${50 + (i % 4) * 9} ${13 + (i % 3) * 3} ${50 + (i % 4) * 9}z`} fill={c("pine")} />)}
    </svg>
  );
}

export function Train() {
  const car = (x: number) => <g key={x}><rect x={x} y="6" width="62" height="28" rx="3" fill="#d8402f" /><path d={`M${x + 6} 12h12v9h-12zM${x + 25} 12h12v9h-12zM${x + 44} 12h12v9h-12z`} fill="#dff1f4" /><path d={`M${x} 26h62`} stroke="#fff" strokeWidth="2.5" /></g>;
  return (
    <svg viewBox="0 0 206 42" className="block w-full" aria-hidden>
      {car(0)}{car(66)}
      <path d="M132 9a3 3 0 0 1 3-3h42c14 0 25 14 28 28h-73z" fill="#d8402f" /><path d="M138 12h12v9h-12zM157 12h12v9h-12zM176 12h5c6 2 10 6 13 9h-18z" fill="#dff1f4" /><path d="M132 26h70" stroke="#fff" strokeWidth="2.5" />
      {[14, 48, 80, 114, 146, 186].map((x) => <circle key={x} cx={x} cy="36" r="5" fill="#1d2b2a" />)}
    </svg>
  );
}

const Post = ({ name, side }: { name: string; side: "left" | "right" }) => (
  <span className={`absolute bottom-6 z-10 flex flex-col items-center ${side === "left" ? "left-3 sm:left-8" : "right-3 sm:right-8"}`}>
    <span className="rounded-md bg-mark p-[3px] text-on-mark"><span className="block rounded-[5px] border-2 border-on-mark px-2 py-0.5 font-sign text-sm font-bold leading-tight sm:px-3 sm:text-base">{name}</span></span>
    <span className="h-8 w-1 bg-[#8b9694] sm:h-11" />
  </span>
);

/** at: how far the train is, from 0 to 1. */
export default function Scene({ at, from, to, label, className = "" }: { at: number; from: string; to: string; label?: string; className?: string }) {
  return (
    <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={`scene relative overflow-hidden ${className}`}>
      <Landscape className="h-full pb-6" />
      <Post name={from} side="left" /><Post name={to} side="right" />
      <div className="absolute inset-x-0 bottom-0 h-6 border-t-[3px] border-[#8b9694] bg-[var(--scene-ground)]" />
      <div className="scene-train absolute bottom-[21px] left-0 z-20 w-28 sm:w-44" style={{ "--at": Math.min(1, Math.max(0, at)) } as React.CSSProperties}><Train /></div>
    </div>
  );
}
