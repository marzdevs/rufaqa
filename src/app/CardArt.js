// Flat vector scenes for the deep cards on Circle home. All drawn for Rufaqa from simple shapes
// (no outside artwork, no people or faces). Each scene sits whole inside its card, on its own ground
// (dunes, a rug, a tray, a sill), anchored to the card's bottom-right unless noted.
// Like the avatar pastels, the colors inside the drawings are fixed; each card's own color comes from
// a theme token (--vote, --here, --khatm, --cheers, --talk, --week), used where a shape must match it.

const art = "pointer-events-none absolute bottom-0 right-0 block";

// Juz vote: dunes across the whole card (low on the left, under the buttons), rising to the right.
export function VoteDunes() {
  return (
    <svg aria-hidden="true" className={`${art} h-[60px] w-full`} viewBox="0 0 310 60" preserveAspectRatio="none">
      <path d="M0 52 Q150 34 310 8 V60 H0Z" fill="#F0CDA8" />
      <path d="M0 56 Q170 44 310 26 V60 H0Z" fill="#E3AE82" />
      <path d="M0 60 Q190 54 310 42 V60 H0Z" fill="#CF925F" />
    </svg>
  );
}

// Juz vote: a signpost in the dunes (a choice), with the sun, a cloud, birds and a palm.
export function VoteSign() {
  return (
    <svg aria-hidden="true" className={art} width="140" height="178" viewBox="0 0 140 178">
      <circle cx="112" cy="34" r="21" fill="#2B6E9C" />
      <circle cx="112" cy="34" r="13" fill="#FFE1A0" />
      <path d="M18 24 q4 -4 8 0 q4 -4 8 0" stroke="#C9DDEE" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M42 14 q3 -3 6 0 q3 -3 6 0" stroke="#C9DDEE" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M40 50 h28 a7 7 0 0 0 0 -14 a10 10 0 0 0 -19 -2 a7 7 0 0 0 -9 16z" fill="#3A80B2" />
      <rect x="14" y="112" width="3.5" height="30" rx="1.75" fill="#5A7A68" />
      <path
        d="M16 114 q-12 -4 -17 5 q10 -4 17 -5z M16 114 q12 -5 19 3 q-10 -3 -19 -3z M16 114 q-4 -11 -15 -11 q9 4 15 11z M16 114 q4 -12 15 -10 q-9 3 -15 10z"
        fill="#4E7A69"
      />
      <rect x="68" y="66" width="6" height="84" rx="2" fill="#7A4A26" />
      <rect x="68" y="66" width="2.5" height="84" fill="#8E5A30" />
      <circle cx="71" cy="64" r="4.5" fill="#E8955A" />
      <path d="M74 74 h40 l9 9 -9 9 h-40z" fill="#E8955A" />
      <path d="M74 87 h45 l-5 5 h-40z" fill="#C97A42" />
      <path d="M68 98 h-36 l-9 9 9 9 h36z" fill="#FBE9D6" />
      <path d="M68 111 h-41 l5 5 h36z" fill="#E7CBAE" />
      <ellipse cx="71" cy="150" rx="13" ry="3" fill="#B87D4E" opacity="0.55" />
    </svg>
  );
}

// Here now: an arched niche with a lantern, and an open mushaf on a wooden stand on a small rug.
export function ReadingArt() {
  const fringe = Array.from({ length: 11 }, (_, i) => `M${58 + i * 6} 130 v2`).join(" ");
  return (
    <svg aria-hidden="true" className={art} width="150" height="132" viewBox="0 0 150 132">
      <path d="M40 132 V64 Q40 18 90 18 Q140 18 140 64 V132Z" fill="#196B59" />
      <path d="M52 132 V68 Q52 30 90 30 Q128 30 128 68 V132Z" fill="#145C4C" />
      <line x1="90" y1="0" x2="90" y2="36" stroke="#0F4A3D" strokeWidth="2" />
      <circle cx="90" cy="54" r="20" fill="#1B6E5B" />
      <circle cx="90" cy="54" r="13" fill="#24806B" />
      <path d="M82 40 h16 l-3 -4 h-10z" fill="#E8B04A" />
      <path d="M82 40 h16 v22 q0 6 -8 6 q-8 0 -8 -6z" fill="#E8B04A" />
      <path d="M85 44 h10 v15 q0 4 -5 4 q-5 0 -5 -4z" fill="#FFE8A8" />
      <path d="M86 68 h8 l-4 5z" fill="#C98F2E" />
      <rect x="56" y="124" width="68" height="6" rx="2" fill="#C8693A" />
      <path d={fringe} stroke="#E8955A" strokeWidth="1.5" />
      <path d="M66 124 L112 96 M114 124 L68 96" stroke="#7A4A26" strokeWidth="6" strokeLinecap="round" />
      <path d="M66 124 L112 96" stroke="#9A6232" strokeWidth="3" strokeLinecap="round" />
      <path d="M90 106 Q76 94 60 98 L62 110 Q76 106 90 114Z" fill="#FFF6E8" />
      <path d="M90 106 Q104 94 120 98 L118 110 Q104 106 90 114Z" fill="#F3E6CF" />
      <path d="M66 102 q10 -3 20 2 M66 106 q10 -3 20 2 M94 104 q10 -5 20 -2 M94 108 q10 -5 20 -2" stroke="#C9B89A" strokeWidth="1" fill="none" />
    </svg>
  );
}

// Khatm: dunes across the card, a crescent with stars and a palm on the right (the wheel sits on the left).
export function KhatmArt() {
  return (
    <svg aria-hidden="true" className={`${art} h-full w-full`} viewBox="0 0 310 146" preserveAspectRatio="xMaxYMax slice">
      <circle cx="292" cy="20" r="9" fill="#FFE1A0" />
      <circle cx="296" cy="16.5" r="7.5" fill="var(--color-khatm)" />
      <circle cx="270" cy="12" r="1.3" fill="#FBE0CC" />
      <circle cx="300" cy="44" r="1.2" fill="#FBE0CC" />
      <path d="M0 116 Q80 98 160 110 T310 100 V146 H0Z" fill="#B65A2E" />
      <rect x="290" y="84" width="4" height="26" rx="2" fill="#7A3F18" />
      <path
        d="M292 86 q-12 -3 -18 5 q10 -4 18 -5z M292 86 q12 -4 19 3 q-10 -3 -19 -3z M292 86 q-5 -11 -15 -11 q9 4 15 11z M292 86 q5 -12 15 -9 q-9 3 -15 9z"
        fill="#7A3F18"
      />
      <path d="M0 134 Q110 118 220 128 T310 124 V146 H0Z" fill="#A34E26" />
    </svg>
  );
}

function TeaGlass({ x }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M53 46 h14 q-3 8 -3.5 11 q2.5 5 2.5 11 h-12 q0 -6 2.5 -11 q-0.5 -3 -3.5 -11z" fill="#FFF7F2" opacity="0.92" />
      <path d="M54.8 52 h10.4 q-1.5 4 -1.7 5 q2.5 5 2.5 11 h-12 q0 -6 2.5 -11 q-0.2 -1 -1.7 -5z" fill="#A9461F" />
      <rect x="53" y="45" width="14" height="2" rx="1" fill="#E8B04A" />
      <ellipse cx="60" cy="69" rx="10" ry="2.5" fill="#FFF7F2" />
    </g>
  );
}

// Cheers: a brass tray with a dallah (coffee pot), two tulip glasses of tea and a bowl of dates. Top-right.
export function TeaArt() {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute right-0 top-1 block" width="170" height="92" viewBox="0 0 170 92">
      <ellipse cx="94" cy="78" rx="72" ry="10" fill="#C98F2E" />
      <ellipse cx="94" cy="75" rx="72" ry="10" fill="#E8B04A" />
      <ellipse cx="94" cy="75" rx="62" ry="7" fill="#F0C266" />
      <path d="M60 40 q-4 -6 0 -11 q4 -5 0 -10" stroke="#E7A6BC" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M86 40 q-4 -6 0 -11 q4 -5 0 -10" stroke="#E7A6BC" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M30 70 q0 -10 14 -10 q14 0 14 10z" fill="#FBF3EA" />
      <ellipse cx="38" cy="59" rx="4.5" ry="3" fill="#6E3214" />
      <ellipse cx="47" cy="58" rx="4.5" ry="3" fill="#7E3C1A" />
      <ellipse cx="43" cy="55" rx="4.5" ry="3" fill="#5E2A10" />
      <TeaGlass x={0} />
      <TeaGlass x={26} />
      <path d="M126 70 q-12 0 -10 -13 q2 -11 10 -15 v-6 h12 v6 q8 4 10 15 q2 13 -10 13z" fill="#D9A13E" />
      <path d="M126 70 q-12 0 -10 -13 q2 -11 10 -15 v-6 h5 v6 q-6 6 -6 28z" fill="#E8B04A" />
      <path d="M124 36 q8 -12 16 0z" fill="#E8B04A" />
      <circle cx="132" cy="27" r="2.5" fill="#C98F2E" />
      <path d="M118 48 q-10 -2 -16 -14 l3 -2 q6 9 14 10" fill="#D9A13E" />
      <path d="M146 44 q10 4 4 18" stroke="#C98F2E" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M140 46 q3 8 1 18" stroke="#F6D88E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// Circle talk: an arched window at night on a sill, with a potted plant and an open journal with a pen.
export function WindowArt() {
  return (
    <svg aria-hidden="true" className={art} width="140" height="150" viewBox="0 0 140 150">
      <path d="M30 118 V58 Q30 18 76 18 Q122 18 122 58 V118Z" fill="#4A5DA0" />
      <path d="M38 118 V60 Q38 26 76 26 Q114 26 114 60 V118Z" fill="#17214A" />
      <path d="M76 26 V118 M38 78 H114" stroke="#4A5DA0" strokeWidth="3" />
      <circle cx="94" cy="48" r="9" fill="#FFE1A0" />
      <circle cx="98.5" cy="44.5" r="7.5" fill="#17214A" />
      <circle cx="54" cy="46" r="1.5" fill="#fff" />
      <circle cx="62" cy="64" r="1" fill="#fff" />
      <circle cx="100" cy="96" r="1.2" fill="#fff" />
      <circle cx="56" cy="100" r="1.4" fill="#fff" />
      <rect x="20" y="116" width="120" height="8" rx="2" fill="#5B6FB4" />
      <rect x="24" y="124" width="116" height="4" fill="#3B4C8C" />
      <path d="M34 116 h16 l-2 -16 h-12z" fill="#C8693A" />
      <path d="M42 100 q-10 -10 -4 -22 q6 8 4 22z M42 100 q8 -14 18 -14 q-6 10 -18 14z M42 100 q-2 -16 6 -24 q2 12 -6 24z" fill="#4FB3A1" />
      <path d="M72 116 l22 -4 22 4z" fill="#F5F8FC" />
      <path d="M72 116 l22 -4 v4z" fill="#E4E9F4" />
      <path d="M102 110 l14 -16" stroke="#E8955A" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// This week: a night dune along the bottom, and a few stars near the top.
export function WeekArt() {
  return (
    <>
      <svg aria-hidden="true" className={`${art} h-[30px] w-full`} viewBox="0 0 310 30" preserveAspectRatio="none">
        <path d="M0 18 Q90 4 180 14 T310 8 V30 H0Z" fill="#1B2D57" />
      </svg>
      <svg aria-hidden="true" className="pointer-events-none absolute left-1/3 top-2 block" width="90" height="30" viewBox="0 0 90 30">
        <circle cx="10" cy="20" r="1.3" fill="#fff" />
        <circle cx="46" cy="8" r="1" fill="#fff" />
        <circle cx="80" cy="18" r="1.2" fill="#fff" />
      </svg>
    </>
  );
}

// Circle points: three rising stone steps toward a small flag, under a crescent and stars (steady progress,
// not a podium). Anchored bottom-right.
export function PointsArt() {
  return (
    <svg aria-hidden="true" className={art} width="130" height="88" viewBox="0 0 130 88">
      <circle cx="100" cy="20" r="9" fill="#FFE1A0" />
      <circle cx="104" cy="16.5" r="7.5" fill="var(--color-points)" />
      <circle cx="70" cy="14" r="1.3" fill="#fff" />
      <circle cx="122" cy="40" r="1.1" fill="#fff" />
      <circle cx="48" cy="30" r="1" fill="#fff" />
      <rect x="30" y="66" width="34" height="22" rx="3" fill="#7A65A8" />
      <rect x="30" y="66" width="34" height="5" rx="2" fill="#9682C4" />
      <rect x="62" y="52" width="34" height="36" rx="3" fill="#6E5A9E" />
      <rect x="62" y="52" width="34" height="5" rx="2" fill="#8C78BC" />
      <rect x="94" y="38" width="36" height="50" rx="3" fill="#7A65A8" />
      <rect x="94" y="38" width="36" height="5" rx="2" fill="#9682C4" />
      <rect x="110" y="14" width="2.5" height="25" rx="1" fill="#3E2F63" />
      <path d="M112.5 15 l12 4.5 -12 4.5z" fill="#E8955A" />
    </svg>
  );
}

// Where everyone is: a string of Ramadan lanterns across the top (the circle gathered together),
// and a soft sand dune along the bottom. On the light sand card.
const LANTERNS = [
  [30, 17, "#C8693A"],
  [78, 24, "#1F5F8B"],
  [126, 24, "#C8693A"],
  [174, 19, "#1F5F8B"],
  [222, 15, "#C8693A"],
  [270, 12, "#1F5F8B"],
];

export function EveryoneArt() {
  return (
    <>
      <svg aria-hidden="true" className="pointer-events-none absolute left-0 top-0 block h-[48px] w-full" viewBox="0 0 310 48" preserveAspectRatio="none">
        <path d="M0 6 Q75 30 150 18 T310 10" fill="none" stroke="#B98A5A" strokeWidth="1.5" />
        {LANTERNS.map(([x, y, c]) => (
          <g key={x}>
            <line x1={x} y1={y} x2={x} y2={y + 6} stroke="#B98A5A" strokeWidth="1.2" />
            <path d={`M${x - 5} ${y + 6} h10 l-2 -2 h-6z`} fill="#C98F2E" />
            <path d={`M${x - 6} ${y + 8} q6 -4 12 0 v10 q-6 6 -12 0z`} fill={c} />
            <rect x={x - 2.5} y={y + 10} width="5" height="7" rx="2" fill="#FFE8A8" />
            <path d={`M${x - 2} ${y + 21} h4 l-2 4z`} fill="#C98F2E" />
          </g>
        ))}
      </svg>
      <svg aria-hidden="true" className={`${art} h-[26px] w-full`} viewBox="0 0 310 26" preserveAspectRatio="none">
        <path d="M0 14 Q90 2 180 10 T310 6 V26 H0Z" fill="#EED7BC" />
      </svg>
    </>
  );
}

// The khatm wheel: 30 segments, one per juz, filled in apricot as the circle finishes them.
// fresh: the segment just added (on the finish screen), in white.
export function KhatmWheel({ filled, size = 104, fresh = -1 }) {
  const c = size / 2;
  const R = c - 4;
  const r = R - 8;
  const gap = 0.035;
  const pt = (a, rad) => `${c + rad * Math.cos(a)} ${c + rad * Math.sin(a)}`;
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="flex-shrink-0">
      {Array.from({ length: 30 }, (_, i) => {
        const a0 = (i / 30) * 2 * Math.PI - Math.PI / 2 + gap;
        const a1 = ((i + 1) / 30) * 2 * Math.PI - Math.PI / 2 - gap;
        return (
          <path
            key={i}
            d={`M${pt(a0, R)} A${R} ${R} 0 0 1 ${pt(a1, R)} L${pt(a1, r)} A${r} ${r} 0 0 0 ${pt(a0, r)}Z`}
            fill={i === fresh ? "#FFFFFF" : i < filled ? "#FFE1A0" : "#A34E26"}
          />
        );
      })}
      <circle cx={c} cy={c} r={r - 4} fill="#B65A2E" />
      <text x={c} y={c + 2} textAnchor="middle" className="fill-white font-serif" fontSize="24">
        {filled}
      </text>
      <text x={c} y={c + 18} textAnchor="middle" className="fill-khatmsub" fontSize="11">
        of 30 juz
      </text>
    </svg>
  );
}

// Finish screen: a string of glowing lanterns across the top and dunes along the bottom, in khatm terracotta.
export function FinishArt() {
  return (
    <>
      <svg aria-hidden="true" className="pointer-events-none absolute left-0 top-0 block h-[40px] w-full" viewBox="0 0 316 40" preserveAspectRatio="none">
        <path d="M0 4 Q80 26 160 14 T316 8" fill="none" stroke="#FBE0CC" strokeOpacity="0.6" strokeWidth="1.2" />
      </svg>
      <svg aria-hidden="true" className="pointer-events-none absolute left-0 top-0 block w-full" height="40" viewBox="0 0 316 40" preserveAspectRatio="xMidYMin meet">
        {[[60, 15], [150, 13], [250, 9]].map(([x, y]) => (
          <g key={x}>
            <line x1={x + 4.5} y1={y - 4} x2={x + 4.5} y2={y} stroke="#FBE0CC" strokeOpacity="0.6" strokeWidth="1" />
            <path d={`M${x} ${y + 2} h9 l-1.5 -2 h-6z`} fill="#E8B04A" />
            <rect x={x} y={y + 2} width="9" height="12" rx="3" fill="#FFE1A0" />
            <path d={`M${x + 3} ${y + 14} h3 l-1.5 3z`} fill="#E8B04A" />
          </g>
        ))}
      </svg>
      <svg aria-hidden="true" className={`${art} h-[70px] w-full`} viewBox="0 0 316 70" preserveAspectRatio="none">
        <path d="M0 40 Q90 18 170 34 T316 26 V70 H0Z" fill="#B65A2E" />
        <path d="M0 56 Q120 40 220 52 T316 48 V70 H0Z" fill="#A34E26" />
      </svg>
    </>
  );
}

// ---------- My day ----------

// Prayers: a mosque with real volume, drawn flat: each shape has a lit face and a shaded face (no gradients).
// A layered sun with rings of light, green hills, a palm. Top-right.
export function PrayerArt() {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute right-0 top-0 block" width="200" height="130" viewBox="0 0 200 130">
      {/* sun: two rings of light, then a sun with a lit half and a warmer half, and a small highlight */}
      <circle cx="150" cy="36" r="30" fill="#2A8F75" />
      <circle cx="150" cy="36" r="21" fill="#3BA386" />
      <circle cx="150" cy="36" r="13" fill="#FFD27A" />
      <path d="M150 23 a13 13 0 0 1 0 26z" fill="#F7BC55" />
      <circle cx="145.5" cy="31.5" r="3.2" fill="#FFE9B5" />
      <circle cx="84" cy="18" r="1.4" fill="#fff" />
      <circle cx="110" cy="50" r="1" fill="#fff" />
      <path d="M30 130 Q90 92 150 104 T200 96 V130Z" fill="#2A9578" />
      <ellipse cx="112" cy="122" rx="52" ry="5" fill="#17644F" />
      {/* hall: top, front and side faces */}
      <path d="M72 92 h44 v30 h-44z" fill="#EAF2EC" />
      <path d="M116 92 l12 -6 v30 l-12 6z" fill="#B9CFC2" />
      <path d="M72 92 l12 -6 h44 l-12 6z" fill="#F7FBF8" />
      {/* dome: lit half, shaded half, a highlight */}
      <path d="M78 92 a16 16 0 0 1 32 0z" fill="#3FB58F" />
      <path d="M94 76 a16 16 0 0 1 16 16 h-16z" fill="#2A8F75" />
      <path d="M82 88 a12 12 0 0 1 8 -9" fill="none" stroke="#7FE0BC" strokeWidth="2" strokeLinecap="round" />
      <rect x="93" y="69" width="2" height="7" fill="#C98F2E" />
      <circle cx="94" cy="68" r="2.2" fill="#FFD27A" />
      <path d="M89 122 v-13 a5 5 0 0 1 10 0 v13z" fill="#1E7A66" />
      <path d="M90.5 122 v-12 a3.5 3.5 0 0 1 7 0 v12z" fill="#FFD27A" />
      <path d="M76 106 v-5 a2.5 2.5 0 0 1 5 0 v5z M107 106 v-5 a2.5 2.5 0 0 1 5 0 v5z" fill="#2A8F75" />
      {/* minaret: front and side, a two-tone cap and a balcony */}
      <path d="M134 66 h7 v52 h-7z" fill="#EAF2EC" />
      <path d="M141 66 l4 -2 v52 l-4 2z" fill="#B9CFC2" />
      <path d="M132.5 66 h10 l-5 -12z" fill="#3FB58F" />
      <path d="M137.5 54 l5 12 h-5z" fill="#2A8F75" />
      <rect x="132.5" y="80" width="12" height="3" rx="1" fill="#3FB58F" />
      <path d="M0 130 Q70 108 130 120 T200 116 V130Z" fill="#17644F" />
      <rect x="172" y="88" width="3.5" height="30" rx="1.5" fill="#6B4A2E" />
      <rect x="174" y="88" width="1.5" height="30" fill="#4E351F" />
      <path d="M173.7 90 q-12 -3 -18 5 q9 -4 18 -5z M173.7 90 q12 -4 19 4 q-9 -3 -19 -4z M173.7 90 q-4 -11 -14 -11 q8 3 14 11z" fill="#7BC4A4" />
      <path d="M173.7 90 q4 -12 14 -10 q-8 2 -14 10z" fill="#5FAE8B" />
    </svg>
  );
}

// Each prayer as a small window onto its sky. The one place soft gradients are used (the sky and a sheen),
// so each window reads like a little lit tile; the sun and moon inside stay flat.
const SKY = {
  Fajr: ["#F6C9B6", "dawn"],
  Dhuhr: ["#9FD3F2", "high"],
  Asr: ["#F7D9A6", "low"],
  Maghrib: ["#E98A5E", "set"],
  Isha: ["#2B3F78", "moon"],
};

export function PrayerIcon({ prayer }) {
  const [bg, kind] = SKY[prayer];
  const id = `sky-${prayer}`;
  return (
    <svg aria-hidden="true" width="34" height="34" viewBox="0 0 34 34" className="block">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={bg} />
          <stop offset="1" stopColor="#fff" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <rect width="34" height="34" fill={bg} />
      <rect width="34" height="34" fill={`url(#${id})`} />
      {kind === "dawn" && (
        <>
          <circle cx="17" cy="27" r="8" fill="#FFE1A0" />
          <path d="M0 26 Q17 20 34 26 V34 H0Z" fill="#7BC4A4" />
          <path d="M0 30 Q17 26 34 30 V34 H0Z" fill="#4E9E80" />
        </>
      )}
      {kind === "high" && (
        <>
          <circle cx="17" cy="13" r="10" fill="none" stroke="#FFD27A" strokeOpacity="0.5" strokeWidth="2" />
          <circle cx="17" cy="13" r="7" fill="#FFD27A" />
          <path d="M0 28 Q17 24 34 28 V34 H0Z" fill="#7BC4A4" />
        </>
      )}
      {kind === "low" && (
        <>
          <circle cx="23" cy="19" r="6.5" fill="#F2A33A" />
          <path d="M0 26 Q17 21 34 26 V34 H0Z" fill="#C9A06A" />
          <path d="M0 30 Q17 27 34 30 V34 H0Z" fill="#A9804E" />
        </>
      )}
      {kind === "set" && (
        <>
          <circle cx="17" cy="26" r="9" fill="#FFC870" />
          <path d="M0 25 Q17 21 34 25 V34 H0Z" fill="#B65A2E" />
          <path d="M0 29 Q17 26 34 29 V34 H0Z" fill="#8F4220" />
        </>
      )}
      {kind === "moon" && (
        <>
          <circle cx="18" cy="14" r="7" fill="#FFE1A0" />
          <circle cx="21.5" cy="11.5" r="6" fill={bg} />
          <circle cx="7" cy="8" r="1" fill="#fff" />
          <circle cx="28" cy="20" r="1" fill="#fff" />
          <path d="M0 28 Q17 24 34 28 V34 H0Z" fill="#1A2C57" />
        </>
      )}
      <rect x="1" y="1" width="32" height="32" rx="10" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="2" />
    </svg>
  );
}

// Tahajjud: the night sky with a glowing crescent, a hanging lantern and a dome on the horizon.
export function TahajjudArt() {
  return (
    <svg aria-hidden="true" className={art} width="120" height="118" viewBox="0 0 120 118">
      <circle cx="80" cy="26" r="20" fill="#2F4A86" />
      <circle cx="80" cy="26" r="14" fill="#3B5A9C" />
      <circle cx="80" cy="26" r="10" fill="#FFE1A0" />
      <circle cx="84.5" cy="21.5" r="8.5" fill="#3B5A9C" />
      <path d="M50 58 l1 2.2 2.2 1 -2.2 1 -1 2.2 -1 -2.2 -2.2 -1 2.2 -1z" fill="#fff" />
      <circle cx="112" cy="54" r="1.2" fill="#fff" />
      <circle cx="62" cy="44" r="1" fill="#fff" />
      <circle cx="104" cy="10" r="1" fill="#fff" />
      {/* lantern on a cord */}
      <line x1="108" y1="0" x2="108" y2="52" stroke="#E8B04A" strokeWidth="1.2" />
      <path d="M101 56 h14 l-3 -4 h-8z" fill="#E8B04A" />
      <path d="M100 58 q8 -5 16 0 v16 q-8 7 -16 0z" fill="#C98F2E" />
      <rect x="104" y="61" width="8" height="12" rx="3" fill="#FFE7A8" />
      <path d="M105.5 78 h5 l-2.5 5z" fill="#E8B04A" />
      {/* horizon with a small dome and minaret */}
      <path d="M0 118 Q40 96 80 104 T120 98 V118Z" fill="#1A2C57" />
      <path d="M70 104 a11 11 0 0 1 22 0z" fill="#14234A" />
      <rect x="68" y="103" width="26" height="15" fill="#14234A" />
      <rect x="56" y="92" width="5" height="26" fill="#14234A" />
      <path d="M55 92 h7 l-3.5 -7z" fill="#14234A" />
      <path d="M78 118 v-7 a3 3 0 0 1 6 0 v7z" fill="#FFD27A" />
    </svg>
  );
}

// Fasting: the sun setting over the dunes in bands of light, with dates and a glass of water for iftar.
export function FastingArt() {
  return (
    <svg aria-hidden="true" className={art} width="130" height="118" viewBox="0 0 130 118">
      <circle cx="80" cy="74" r="40" fill="#D27A48" />
      <circle cx="80" cy="74" r="29" fill="#DD8A55" />
      <circle cx="80" cy="74" r="18" fill="#FFC870" />
      <circle cx="80" cy="74" r="12" fill="#FFE1A0" />
      <path d="M96 16 q5 -3.5 10 0 q5 -3.5 10 0" fill="none" stroke="#FBE0CC" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M0 118 V88 Q40 70 80 82 T130 76 V118Z" fill="#B65A2E" />
      <path d="M0 118 V100 Q50 88 100 98 T130 96 V118Z" fill="#A34E26" />
      {/* a low tray with a bowl of dates and a glass of water */}
      <ellipse cx="74" cy="108" rx="34" ry="5" fill="#E8B04A" />
      <path d="M50 104 q12 9 24 0z" fill="#FBE0CC" />
      <ellipse cx="56" cy="102" rx="3.2" ry="2.2" fill="#6B3420" />
      <ellipse cx="62" cy="101" rx="3.2" ry="2.2" fill="#7E4026" />
      <ellipse cx="68" cy="102" rx="3.2" ry="2.2" fill="#6B3420" />
      <path d="M84 88 h12 l-1.5 18 h-9z" fill="#E6F3FA" />
      <path d="M85 95 h10 l-1 11 h-8z" fill="#7FC1DE" />
    </svg>
  );
}

// Journal: a writing desk at night: an open notebook, a warm lamp, a small plant, under a few stars.
export function DeskArt() {
  return (
    <svg aria-hidden="true" className={art} width="160" height="150" viewBox="0 0 160 150">
      <circle cx="58" cy="26" r="1.3" fill="#fff" />
      <circle cx="96" cy="16" r="1" fill="#fff" />
      <circle cx="140" cy="34" r="1.2" fill="#fff" />
      {/* warm light from the lamp */}
      <path d="M100 72 L76 128 H150 L126 72Z" fill="#FFE1A0" opacity="0.16" />
      <rect x="0" y="126" width="160" height="24" fill="#24346A" />
      <rect x="0" y="122" width="160" height="7" rx="2" fill="#4A5C9E" />
      {/* open notebook */}
      <path d="M38 122 L44 100 H80 L82 122Z" fill="#FFF8EC" />
      <path d="M82 122 L84 100 H120 L124 122Z" fill="#FFF3E2" />
      <path d="M82 100 V122" stroke="#E3D3BC" strokeWidth="1.2" />
      <path d="M49 106 h26 M48 111 h22 M47 116 h25 M89 106 h26 M89 111 h20 M90 116 h24" stroke="#C9B79E" strokeWidth="1.4" strokeLinecap="round" />
      <rect x="112" y="96" width="3" height="20" rx="1.5" transform="rotate(28 113 106)" fill="#E8955A" />
      {/* lamp */}
      <rect x="111" y="70" width="3.5" height="52" fill="#C98F2E" />
      <ellipse cx="113" cy="122" rx="10" ry="2.5" fill="#C98F2E" />
      <path d="M99 72 h28 l-6 -20 h-16z" fill="#E8955A" />
      <rect x="99" y="70" width="28" height="3" rx="1.5" fill="#C8693A" />
      {/* plant */}
      <path d="M14 122 h16 l-2 -16 h-12z" fill="#C8693A" />
      <path d="M22 106 q-12 -14 -4 -26 q8 12 4 26z" fill="#7BC4A4" />
      <path d="M22 106 q10 -12 10 -24 q-12 8 -10 24z" fill="#5FAE8B" />
      <path d="M22 106 q-2 -16 4 -30 q4 16 -4 30z" fill="#8FD0B2" />
    </svg>
  );
}

// ---- Side menu scenes (computers only): one per page, at the bottom of the tinted menu. ----
// Each is 200×120, drawn with flat light and shadow faces like the My day mosque.
const menuArt = "pointer-events-none block h-auto w-full";

// Circle: a string of lanterns over the dunes at dusk, a palm, a crescent.
export function CircleMenuArt() {
  const lanterns = [
    [44, 40, "#E8955A", "#C8693A"],
    [84, 50, "#3A7BA8", "#1F5F8B"],
    [124, 46, "#E8955A", "#C8693A"],
    [160, 34, "#3A7BA8", "#1F5F8B"],
  ];
  return (
    <svg aria-hidden="true" className={menuArt} viewBox="0 0 200 120">
      <path d="M150 18 a10 10 0 1 0 9 14 a8 8 0 1 1 -9 -14z" fill="#F7D488" />
      <circle cx="30" cy="16" r="1.2" fill="#8DB3D3" />
      <circle cx="104" cy="12" r="1" fill="#8DB3D3" />
      <path d="M10 20 Q60 46 100 36 T196 18" fill="none" stroke="#7E95A8" strokeWidth="1.2" />
      {lanterns.map(([x, y, lit, shade]) => (
        <g key={x}>
          <path d={`M${x} ${y - 14} V${y - 6}`} stroke="#7E95A8" strokeWidth="1" />
          <path d={`M${x - 4} ${y - 6} h8 l2 3 h-12z`} fill="#B9862F" />
          <path d={`M${x - 6} ${y - 3} h12 l-1 13 h-10z`} fill={lit} />
          <path d={`M${x} ${y - 3} h6 l-1 13 h-5z`} fill={shade} />
          <path d={`M${x - 3} ${y} h4 v7 h-4z`} fill="#FFE7B0" />
          <path d={`M${x - 4} ${y + 10} h8 l-2 3 h-4z`} fill="#B9862F" />
          <circle cx={x} cy={y + 4} r="11" fill="#FFE1A0" opacity="0.18" />
        </g>
      ))}
      <path d="M0 92 Q50 74 104 86 T200 80 V120 H0Z" fill="#C9DFF0" />
      <path d="M104 86 Q150 96 200 80 V120 H104Z" fill="#B7D2E8" />
      <rect x="168" y="62" width="3" height="26" rx="1.5" fill="#8A6A4A" />
      <path d="M169.5 63 q-12 -3 -17 5 q8 -4 17 -5z M169.5 63 q12 -4 18 4 q-9 -3 -18 -4z M169.5 63 q-4 -11 -14 -10 q8 3 14 10z M169.5 63 q5 -11 14 -9 q-8 2 -14 9z" fill="#4E8A73" />
      <path d="M0 104 Q70 90 130 100 T200 96 V120 H0Z" fill="#F3D5BA" />
      <path d="M0 104 Q40 96 70 98 Q40 104 0 112z" fill="#F9E4D0" />
      <path d="M0 114 Q90 104 200 110 V120 H0Z" fill="#E9BF97" />
    </svg>
  );
}

// Read: an open mushaf on a carved wooden rehal (folding stand), on a prayer rug, a soft lamp glow behind.
export function ReadMenuArt() {
  return (
    <svg aria-hidden="true" className={menuArt} viewBox="0 0 200 120">
      <circle cx="100" cy="52" r="44" fill="#FFF4E6" />
      <circle cx="100" cy="52" r="30" fill="#FFFAF2" />
      <circle cx="30" cy="24" r="2" fill="#E8955A" opacity="0.7" />
      <circle cx="172" cy="30" r="3" fill="#E8955A" opacity="0.7" />
      <circle cx="160" cy="16" r="1.4" fill="#E8955A" opacity="0.6" />
      {/* the rug */}
      <path d="M22 104 L178 104 L190 118 L10 118Z" fill="#C8693A" />
      <path d="M30 106 L170 106 L178 116 L22 116Z" fill="none" stroke="#F3C9A2" strokeWidth="1" strokeDasharray="3 3" />
      <path d="M22 104 L178 104 L180 107 L20 107Z" fill="#A9562D" />
      {/* the rehal: two crossed boards, lit and shaded */}
      <path d="M58 104 L120 58 L128 62 L68 104Z" fill="#8A4A24" />
      <path d="M142 104 L80 58 L72 62 L132 104Z" fill="#A9612F" />
      <path d="M80 58 L74 62 L132 104 L136 104Z" fill="#C27A44" />
      <path d="M95 80 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0" fill="#7A3F1E" />
      {/* the open mushaf */}
      <path d="M100 66 Q82 54 56 58 L60 82 Q82 78 100 88Z" fill="#2F6B55" />
      <path d="M100 66 Q118 54 144 58 L140 82 Q118 78 100 88Z" fill="#245744" />
      <path d="M100 64 Q83 50 60 54 L63 78 Q83 74 100 85Z" fill="#FFF8EC" />
      <path d="M100 64 Q117 50 140 54 L137 78 Q117 74 100 85Z" fill="#FFFFFF" />
      <path d="M100 64 Q117 50 140 54 L139 58 Q118 55 100 68Z" fill="#F3E6D6" />
      <g stroke="#D9B898" strokeWidth="1" strokeLinecap="round">
        <path d="M68 60 Q82 58 94 64" /><path d="M68 65 Q82 63 94 69" /><path d="M68 70 Q82 68 94 74" /><path d="M69 75 Q82 73 92 78" />
        <path d="M106 64 Q118 58 132 60" /><path d="M106 69 Q118 63 132 65" /><path d="M106 74 Q118 68 132 70" /><path d="M108 78 Q118 73 131 75" />
      </g>
      <path d="M100 64 V86" stroke="#E2CDB6" strokeWidth="1" />
      <path d="M103 84 L105 96 L101 93 L98 96 L99 85Z" fill="#B4506F" />
    </svg>
  );
}

// Journal: an evening desk: a lamp with its warm light, an open notebook and pen, a tea glass, a plant.
export function JournalMenuArt() {
  return (
    <svg aria-hidden="true" className={menuArt} viewBox="0 0 200 120">
      {/* window with a crescent */}
      <path d="M22 64 V26 a18 18 0 0 1 36 0 V64Z" fill="#3B4C8A" />
      <path d="M40 8 a18 18 0 0 1 18 18 V64 H40Z" fill="#33437C" />
      <path d="M44 22 a6 6 0 1 0 6 8 a5 5 0 1 1 -6 -8z" fill="#F7D488" />
      <circle cx="30" cy="34" r="1" fill="#fff" /><circle cx="36" cy="50" r="0.9" fill="#fff" />
      <path d="M40 10 V64 M22 40 H58" stroke="#E9EBF6" strokeWidth="2" />
      <path d="M18 64 H62 v4 H18z" fill="#C9CEE6" />
      {/* light from the lamp */}
      <path d="M150 44 L120 98 L186 98 L162 44Z" fill="#FFE7B0" opacity="0.35" />
      {/* desk */}
      <path d="M0 98 H200 V106 H0Z" fill="#B7BDD9" />
      <path d="M0 106 H200 V120 H0Z" fill="#9EA6CC" />
      {/* lamp */}
      <path d="M144 24 h24 l9 20 h-42z" fill="#E8955A" />
      <path d="M156 24 h12 l9 20 h-21z" fill="#C8693A" />
      <path d="M140 44 h32 l-2 3 h-28z" fill="#FFE7B0" />
      <path d="M155 47 v46" stroke="#B9862F" strokeWidth="3" />
      <path d="M145 93 h20 a3 3 0 0 1 3 3 v2 h-26 v-2 a3 3 0 0 1 3 -3z" fill="#B9862F" />
      {/* notebook and pen */}
      <path d="M72 96 L76 80 Q90 78 104 84 L104 98Z" fill="#FFF8EC" />
      <path d="M104 84 Q118 78 132 80 L136 96 L104 98Z" fill="#FFFFFF" />
      <path d="M72 96 L104 98 L136 96 L136 99 L104 101 L72 99Z" fill="#2E3F7A" />
      <g stroke="#B7BDD9" strokeWidth="1"><path d="M80 85 Q90 83 100 87" /><path d="M79 90 Q90 88 100 92" /><path d="M108 87 Q118 83 128 85" /><path d="M108 92 Q118 88 130 90" /></g>
      <path d="M112 94 L132 76 L135 79 L115 97Z" fill="#D46A8C" />
      <path d="M112 94 L115 97 L110 99Z" fill="#7A3F1E" />
      {/* tea glass */}
      <path d="M178 82 h12 l-2 16 h-8z" fill="#F2E7DA" opacity="0.9" />
      <path d="M179 87 h10 l-1.5 11 h-7z" fill="#C8693A" />
      <path d="M182 74 q-3 -4 0 -8 M186 74 q3 -4 0 -8" stroke="#B7BDD9" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      {/* plant */}
      <path d="M8 98 V86 H22 V98Z" fill="#C8693A" />
      <path d="M15 86 V98 H22 V86Z" fill="#A9562D" />
      <path d="M15 86 Q4 74 8 62 Q18 72 15 86Z" fill="#5E9C82" />
      <path d="M15 86 Q26 72 22 60 Q12 70 15 86Z" fill="#4E8A73" />
      <path d="M15 86 Q15 70 15 56 Q20 70 15 86Z" fill="#6FAE92" />
    </svg>
  );
}

// My day: a small mosque in morning light (lit front, shaded side, two-tone dome), the sun, a palm.
export function MyDayMenuArt() {
  return (
    <svg aria-hidden="true" className={menuArt} viewBox="0 0 200 120">
      <circle cx="152" cy="30" r="22" fill="#FFE9B5" opacity="0.6" />
      <circle cx="152" cy="30" r="15" fill="#FFD27A" />
      <path d="M152 15 a15 15 0 0 1 0 30z" fill="#F7BC55" />
      <path d="M144 22 a9 9 0 0 1 6 -3" stroke="#FFF1CC" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M14 30 q8 -6 14 0 q6 -5 12 0z" fill="#FFFFFF" opacity="0.9" />
      <path d="M0 96 Q60 84 120 92 T200 88 V120 H0Z" fill="#BFE2D5" />
      {/* minaret */}
      <rect x="48" y="40" width="9" height="58" fill="#FFFFFF" />
      <rect x="57" y="40" width="4" height="58" fill="#D7ECE4" />
      <path d="M45 56 h19 v4 h-19z" fill="#2FA58C" />
      <path d="M47 40 L54 26 L62 40Z" fill="#2FA58C" />
      <path d="M54 26 L62 40 H56Z" fill="#1E7A66" />
      <path d="M54 26 v-5" stroke="#B9862F" strokeWidth="1.4" />
      {/* hall */}
      <path d="M70 66 H128 V100 H70Z" fill="#FFFFFF" />
      <path d="M128 66 L140 62 V98 L128 100Z" fill="#D7ECE4" />
      <path d="M70 66 L82 62 H140 L128 66Z" fill="#EAF6F1" />
      {/* dome */}
      <path d="M78 66 Q78 38 99 36 Q120 38 120 66Z" fill="#2FA58C" />
      <path d="M99 36 Q120 38 120 66 H99Z" fill="#1E7A66" />
      <path d="M86 56 Q88 44 98 40" stroke="#7FD0B8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M99 36 v-7" stroke="#B9862F" strokeWidth="1.4" />
      <path d="M96 29 a3 3 0 1 0 4 -2 a2.4 2.4 0 1 1 -4 2z" fill="#B9862F" />
      {/* door and windows */}
      <path d="M92 100 V86 a7 7 0 0 1 14 0 V100Z" fill="#E8955A" />
      <path d="M99 79 a7 7 0 0 1 7 7 V100 H99Z" fill="#C8693A" />
      <path d="M76 78 a4 4 0 0 1 8 0 v8 h-8z M114 78 a4 4 0 0 1 8 0 v8 h-8z" fill="#9FD3C2" />
      {/* palm */}
      <path d="M170 100 Q168 80 172 64" stroke="#8A6A4A" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M171 82 Q169 74 172 64" stroke="#6E5236" strokeWidth="1.5" fill="none" />
      <path d="M172 64 q-14 -4 -20 4 q10 -4 20 -4z M172 64 q14 -5 21 3 q-10 -3 -21 -3z M172 64 q-5 -13 -16 -12 q9 3 16 12z M172 64 q6 -13 16 -10 q-9 2 -16 10z" fill="#4E8A73" />
      <path d="M0 106 Q80 96 200 104 V120 H0Z" fill="#9FD3C2" />
      <path d="M0 106 Q40 100 80 101 Q40 106 0 112z" fill="#B7E0D1" />
    </svg>
  );
}
