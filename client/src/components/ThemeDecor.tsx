/**
 * Decorative, category-specific line-art motifs shown faintly behind the
 * question screen (purely visual, aria-hidden). Strokes use currentColor so
 * each theme tints them via --accent. No interactivity, no logic.
 */
interface Props {
  category: string;
}

export function ThemeDecor({ category }: Props) {
  return (
    <div className={`theme-decor theme-${category}`} aria-hidden="true">
      {category === "ai" && <AiDecor />}
      {category === "sports" && <SportsDecor />}
      {category === "movies" && <MoviesDecor />}
      {category === "history" && <HistoryDecor />}
    </div>
  );
}

const S = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/* ───────────── AI: neural net · circuit · chip · globe ───────────── */
function AiDecor() {
  const l1 = [26, 70, 114];
  const l2 = [48, 92];
  return (
    <>
      <svg className="decor pos-tl pulse" width="190" height="150" viewBox="0 0 190 150" {...S}>
        {l1.map((y) => l2.map((y2) => <line key={`a${y}-${y2}`} x1="28" y1={y} x2="95" y2={y2} opacity="0.6" />))}
        {l2.map((y) => l1.map((y2) => <line key={`b${y}-${y2}`} x1="95" y1={y} x2="162" y2={y2} opacity="0.6" />))}
        {l1.map((y) => <circle className="node" key={`n1${y}`} cx="28" cy={y} r="5" fill="currentColor" stroke="none" />)}
        {l2.map((y) => <circle className="node" key={`n2${y}`} cx="95" cy={y} r="5" fill="currentColor" stroke="none" />)}
        {l1.map((y) => <circle className="node" key={`n3${y}`} cx="162" cy={y} r="5" fill="currentColor" stroke="none" />)}
      </svg>

      <svg className="decor pos-br floaty" width="200" height="150" viewBox="0 0 200 150" {...S}>
        <rect x="78" y="58" width="44" height="44" rx="4" />
        {[68, 80, 92].map((y) => <line key={`pl${y}`} x1="78" y1={y} x2="60" y2={y} />)}
        {[68, 80, 92].map((y) => <line key={`pr${y}`} x1="122" y1={y} x2="140" y2={y} />)}
        {[70, 90].map((x) => <line key={`pt${x}`} x1={x} y1="58" x2={x} y2="40" />)}
        {[110, 130].map((x) => <line key={`pb${x}`} x1={x} y1="102" x2={x} y2="120" />)}
        <circle cx="60" cy="68" r="3" fill="currentColor" stroke="none" />
        <circle cx="140" cy="92" r="3" fill="currentColor" stroke="none" />
        <circle cx="70" cy="40" r="3" fill="currentColor" stroke="none" />
        <circle cx="130" cy="120" r="3" fill="currentColor" stroke="none" />
      </svg>

      <svg className="decor pos-ml spin" width="150" height="150" viewBox="0 0 150 150" {...S}>
        <circle cx="75" cy="75" r="60" />
        <ellipse cx="75" cy="75" rx="26" ry="60" />
        <ellipse cx="75" cy="75" rx="60" ry="26" />
        <line x1="15" y1="75" x2="135" y2="75" />
      </svg>
    </>
  );
}

/* ───────────── Sports: pitch · trophy · whistle · flag ───────────── */
function SportsDecor() {
  return (
    <>
      <svg className="decor pos-bl" width="230" height="230" viewBox="0 0 230 230" {...S}>
        <circle cx="115" cy="115" r="70" />
        <circle cx="115" cy="115" r="6" fill="currentColor" stroke="none" />
        <line x1="115" y1="10" x2="115" y2="220" opacity="0.7" />
      </svg>

      <svg className="decor pos-tr floaty" width="120" height="140" viewBox="0 0 120 140" {...S}>
        <path d="M38 24 H82 V44 a22 22 0 0 1 -44 0 Z" />
        <path d="M38 30 H22 a12 12 0 0 0 16 14" />
        <path d="M82 30 H98 a12 12 0 0 1 -16 14" />
        <line x1="60" y1="66" x2="60" y2="92" />
        <path d="M44 92 H76 l6 16 H38 Z" />
      </svg>

      <svg className="decor pos-br" width="120" height="110" viewBox="0 0 120 110" {...S}>
        <circle cx="62" cy="58" r="26" />
        <path d="M88 50 h24 v16 h-24" />
        <circle cx="62" cy="58" r="6" fill="currentColor" stroke="none" />
        <path d="M40 40 q-14 -18 -30 -14" />
      </svg>

      <svg className="decor pos-tl floaty" width="110" height="130" viewBox="0 0 110 130" {...S}>
        <line x1="26" y1="14" x2="26" y2="120" />
        <path d="M26 22 q26 -16 52 0 q-26 16 -52 0 Z" />
      </svg>
    </>
  );
}

/* ───────────── Movies: film reel · clapperboard · star · spotlight ───────────── */
function MoviesDecor() {
  return (
    <>
      <svg className="decor pos-tl spin" width="160" height="160" viewBox="0 0 160 160" {...S}>
        <circle cx="80" cy="80" r="62" />
        <circle cx="80" cy="80" r="14" />
        {[0, 60, 120, 180, 240, 300].map((deg) => {
          const r = (deg * Math.PI) / 180;
          return <circle key={deg} cx={80 + 40 * Math.cos(r)} cy={80 + 40 * Math.sin(r)} r="9" />;
        })}
      </svg>

      <svg className="decor pos-br floaty" width="180" height="150" viewBox="0 0 180 150" {...S}>
        <rect x="40" y="64" width="110" height="60" rx="4" />
        <path d="M40 50 l110 -10 l4 18 l-110 10 Z" />
        {[58, 78, 98].map((x) => <line key={x} x1={x} y1="38" x2={x + 8} y2="56" />)}
      </svg>

      <svg className="decor pos-tr floaty" width="110" height="110" viewBox="0 0 110 110" {...S}>
        <path d="M55 16 l11 26 l28 2 l-21 19 l7 28 l-25 -15 l-25 15 l7 -28 l-21 -19 l28 -2 Z" />
      </svg>

      <svg className="decor pos-top-center" width="260" height="180" viewBox="0 0 260 180" fill="currentColor" stroke="none">
        <path d="M120 0 L150 0 L210 180 L60 180 Z" opacity="0.5" />
      </svg>
    </>
  );
}

/* ───────────── History: column · compass · scroll · arch ───────────── */
function HistoryDecor() {
  return (
    <>
      <svg className="decor pos-ml" width="120" height="220" viewBox="0 0 120 220" {...S}>
        <path d="M28 28 H92 v12 H28 Z" />
        <path d="M34 40 v150 M52 40 v150 M70 40 v150 M86 40 v150" opacity="0.7" />
        <path d="M22 190 H98 v14 H22 Z" />
      </svg>

      <svg className="decor pos-tr spin" width="150" height="150" viewBox="0 0 150 150" {...S}>
        <circle cx="75" cy="75" r="58" />
        <path d="M75 24 L90 75 L75 126 L60 75 Z" />
        <path d="M24 75 L75 60 L126 75 L75 90 Z" opacity="0.6" />
      </svg>

      <svg className="decor pos-br floaty" width="170" height="120" viewBox="0 0 170 120" {...S}>
        <path d="M34 30 q-14 0 -14 14 v44 q0 14 14 14 h104 q14 0 14 -14 v-44 q0 -14 -14 -14" />
        <path d="M34 30 q14 0 14 14 v44 q0 14 -14 14" />
        <line x1="62" y1="48" x2="124" y2="48" opacity="0.7" />
        <line x1="62" y1="64" x2="124" y2="64" opacity="0.7" />
        <line x1="62" y1="80" x2="104" y2="80" opacity="0.7" />
      </svg>

      <svg className="decor pos-bl floaty" width="150" height="130" viewBox="0 0 150 130" {...S}>
        <path d="M24 120 V64 a51 51 0 0 1 102 0 v56" />
        <line x1="24" y1="120" x2="126" y2="120" />
      </svg>
    </>
  );
}
