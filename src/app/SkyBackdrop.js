"use client";

// The page background: a calm sky that follows your local time (fajr, day, maghrib, night) over a band of dunes
// fixed to the bottom of the screen. Scenery only: your reading track lives on Circle home, not here.
// The whole sky is alive: big clouds sail across, small flocks of birds fly over flapping their wings,
// the sun's rays turn slowly and its glow breathes, stars sparkle, and at night the crescent glows
// and a shooting star crosses now and then.
// Original flat drawing for Rufaqa (no people or faces). Like CardArt, the drawing's colors are fixed here.
// The sky stays light at every hour so headings and text on the page stay easy to read.
// All motion stops with Reduce motion (globals.css).

import { useDayPhase } from "./DuneScene";

const SKY = {
  fajr: { sky: "#F8E9E3", sun: "#F7C98E", sunShade: "#EFA96A", glow: "#FCE0CB", dunes: ["#F2D7C3", "#EBC4A6", "#E0AF8C"], palm: "#7C8C86", star: "#E7B9C4", halo: "#FFFFFF", cloud: "#FFF4EF", shade: "#F3D6CC", bird: "#A98A8E" },
  day: { sky: "#EAF3FB", sun: "#FFD77A", sunShade: "#F5B847", glow: "#FFE9B0", dunes: ["#F1DEC8", "#EACBAA", "#E0B690"], palm: "#5E8A74", star: "#FFFFFF", halo: "#FFFFFF", cloud: "#FFFFFF", shade: "#DCEAF6", bird: "#6E8296" },
  evening: { sky: "#FBE7D8", sun: "#F4955E", sunShade: "#DE6F3A", glow: "#FCCBA6", dunes: ["#F0CDB2", "#E6B494", "#D99D7A"], palm: "#6A6F5E", star: "#F2B48E", halo: "#FFF1E0", cloud: "#FFEFE3", shade: "#F5CDB2", bird: "#9A6A58" },
  night: { sky: "#E3E7F3", sun: null, glow: null, dunes: ["#D3D8EC", "#C1C8E2", "#AEB7D8"], palm: "#5D6A8E", star: "#8D99C6", halo: "#F7E3A6", cloud: "#EEF0F8", shade: "#D5DAEC", bird: null },
};

// Where the stars and sparkles sit, as % of the screen: [left, top, size].
const SPARKLES = [
  [4, 12, 16], [12, 44, 11], [22, 8, 10], [30, 30, 14], [41, 58, 10], [48, 14, 13], [57, 40, 9],
  [64, 6, 14], [72, 52, 11], [80, 22, 10], [88, 46, 15], [95, 10, 11], [8, 66, 10], [93, 64, 9],
  [17, 26, 8], [36, 18, 9], [52, 70, 8], [76, 36, 8],
];
// Clouds: [top %, width px, seconds across, start offset]. They sail across the screen and come back round.
const CLOUDS = [[7, 300, 150, 0], [26, 220, 190, 0.45], [48, 260, 170, 0.75], [64, 180, 210, 0.2]];
// Little flocks: [top %, size, seconds across, start offset, birds].
const FLOCKS = [[16, 1, 42, 0, 3], [38, 0.8, 56, 0.55, 2]];

// A four-point sparkle with a soft halo.
function Sparkle({ size, color, halo }) {
  return (
    <svg width={size * 2} height={size * 2} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="11" fill={halo} opacity="0.35" />
      <path d="M20 4 L23 17 L36 20 L23 23 L20 36 L17 23 L4 20 L17 17Z" fill={color} />
      <circle cx="20" cy="20" r="2.6" fill="#FFFFFF" />
    </svg>
  );
}

// A puffy cloud: a lit top, a soft shaded underside.
function Cloud({ width, color, shade }) {
  return (
    <svg width={width} height={width * 0.45} viewBox="0 0 200 90">
      <path d="M22 80 a22 22 0 0 1 6 -43 a30 30 0 0 1 52 -16 a34 34 0 0 1 60 6 a26 26 0 0 1 38 22 a20 20 0 0 1 -4 31z" fill={color} />
      <path d="M22 80 h152 a20 20 0 0 0 6 -10 q-40 8 -80 6 q-50 -2 -84 -8 a22 22 0 0 0 6 12z" fill={shade} />
      <path d="M62 30 a26 26 0 0 1 22 -12" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.8" />
    </svg>
  );
}

// One bird: a body and two wings that flap.
function Bird({ color, delay }) {
  return (
    <svg width="46" height="27" viewBox="0 0 34 20" className="overflow-visible">
      <path className="flap" style={{ animationDelay: `${delay}s` }} d="M17 12 Q11 2 1 5 Q9 6 17 13z" fill={color} />
      <path className="flap" style={{ animationDelay: `${delay}s` }} d="M17 12 Q23 2 33 5 Q25 6 17 13z" fill={color} />
      <ellipse cx="17" cy="13" rx="3.2" ry="2" fill={color} />
    </svg>
  );
}

// The sun: soft glow rings that breathe, short rounded rays turning slowly, a warm disc with a shaded side
// and a highlight. At night, a crescent with a gold halo and two small stars. Drawn at 190×190.
function SunMoon({ phase, s, className }) {
  return (
    <svg className={`overflow-visible ${className}`} viewBox="0 0 190 190">
      {s.sun ? (
        <>
          <circle className="glow" cx="95" cy="95" r="90" fill={s.glow} opacity="0.5" />
          <circle cx="95" cy="95" r="68" fill={s.glow} opacity="0.75" />
          <g className="spin">
            {Array.from({ length: 16 }, (_, i) => (
              <line
                key={i}
                x1="95"
                y1={i % 2 ? 30 : 24}
                x2="95"
                y2="36"
                stroke={s.sun}
                strokeWidth={i % 2 ? 4 : 5}
                strokeLinecap="round"
                transform={`rotate(${i * 22.5} 95 95)`}
              />
            ))}
          </g>
          <circle cx="95" cy="95" r="46" fill={s.sun} />
          <path d="M95 49 a46 46 0 0 1 0 92 a30 46 0 0 0 0 -92z" fill={s.sunShade} opacity="0.55" />
          <path d="M66 86 a31 31 0 0 1 21 -24" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.65" />
          <circle cx="62" cy="100" r="3.5" fill="#FFFFFF" opacity="0.6" />
          {phase === "fajr" && <path d="M30 28 a17 17 0 1 0 15 25 a14 14 0 1 1 -15 -25z" fill="#F3D8D2" />}
        </>
      ) : (
        <>
          <circle className="glow" cx="95" cy="95" r="88" fill="#F7E3A6" opacity="0.35" />
          <circle cx="95" cy="95" r="64" fill="#F7E3A6" opacity="0.4" />
          <path d="M112 38 a58 58 0 1 0 50 84 a47 47 0 1 1 -50 -84z" fill="#F2CF7E" />
          <path d="M112 38 a58 58 0 0 0 -32 102 a52 52 0 0 1 32 -102z" fill="#E2B455" opacity="0.6" />
          <path d="M70 82 a36 36 0 0 1 16 -28" stroke="#FFF4D2" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.8" />
          <path d="M150 50 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5 l6 -2.5z" fill="#FFFFFF" />
          <circle cx="168" cy="92" r="2.4" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}

// Phones: the sky lives in a band at the top, around the page title, so nothing passes behind card text.
const PHONE_STARS = [[6, 14, 10], [30, 8, 8], [46, 30, 9], [58, 10, 7], [20, 40, 7], [72, 46, 8]]; // [left %, top px ×2, size]

export default function SkyBackdrop() {
  const phase = useDayPhase();
  const s = SKY[phase];
  const night = phase === "night";
  const evening = phase === "evening";
  // How many sparkles show: a few by day, more as it gets dark.
  const shown = { day: 8, fajr: 6, evening: 9, night: SPARKLES.length }[phase];

  return (
    <>
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-[2000ms]" style={{ background: s.sky }}>
      {/* Computers: sparkles, clouds and birds across the whole sky. */}
      <div className="absolute inset-0 hidden lg:block">
      {SPARKLES.slice(0, shown).map(([x, y, size], i) => (
        <span
          key={i}
          className="sparkle absolute"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i % 7) * 0.45}s`, animationDuration: `${2.6 + (i % 4) * 0.6}s` }}
        >
          <Sparkle size={night ? size : size * 0.85} color={s.star} halo={s.halo} />
        </span>
      ))}

      {/* big soft clouds sailing across the screen (thin and pale at night) */}
      {CLOUDS.slice(0, night ? 2 : CLOUDS.length).map(([y, w, secs, offset], i) => (
        <span
          key={i}
          className="sail absolute left-0"
          style={{ top: `${y}%`, animationDuration: `${secs}s`, animationDelay: `${-secs * offset}s`, opacity: night ? 0.55 : 0.95 }}
        >
          <Cloud width={w} color={s.cloud} shade={s.shade} />
        </span>
      ))}

      {/* small flocks of birds flying across, flapping as they go (not at night) */}
      {s.bird &&
        FLOCKS.map(([y, scale, secs, offset, count], i) => (
          <span
            key={i}
            className="fly absolute left-0"
            style={{ top: `${y}%`, animationDuration: `${secs}s`, animationDelay: `${-secs * offset}s` }}
          >
            <span className="bob flex gap-3" style={{ transform: `scale(${scale})`, animationDelay: `${i * 1.3}s` }}>
              {Array.from({ length: count }, (_, b) => (
                <span key={b} style={{ marginTop: `${(b % 2) * 14}px` }}>
                  <Bird color={s.bird} delay={b * 0.18} />
                </span>
              ))}
            </span>
          </span>
        ))}
      </div>

      {night && (
        // A shooting star, now and then.
        <span className="shoot absolute left-[30%] top-[12%]">
          <svg width="140" height="44" viewBox="0 0 140 44">
            <path d="M2 42 L128 6" stroke="#B5BEDF" strokeWidth="2" strokeLinecap="round" />
            <circle cx="128" cy="6" r="6" fill="#F7E3A6" opacity="0.5" />
            <circle cx="128" cy="6" r="3" fill="#FFFFFF" />
          </svg>
        </span>
      )}

      {/* the sun (or the crescent at night): on wide screens top right in the open margin; on laptops low on the right,
          above the dunes, so it never sits behind headings. (On phones it sits beside the page title, below.) */}
      <SunMoon phase={phase} s={s} className="absolute bottom-[210px] right-[3%] hidden h-[140px] w-[140px] lg:block 2xl:bottom-auto 2xl:right-[4%] 2xl:top-[6%] 2xl:h-[190px] 2xl:w-[190px]" />

      {/* the dunes along the bottom (on phones just above the bottom bar), with palms; lanterns at maghrib and night */}
      <svg
        className="absolute inset-x-0 bottom-[56px] h-[120px] w-full lg:bottom-0 lg:h-[300px]"
        viewBox="0 0 1200 300"
        preserveAspectRatio="xMidYMax slice"
      >
        {(night || evening) && (
          <g opacity={night ? 1 : 0.75}>
            <path d="M380 60 Q560 152 740 60" stroke="#A39AB4" strokeWidth="1.2" fill="none" />
            {[[452, 100], [560, 112], [668, 100]].map(([x, y]) => (
              <g key={x}>
                <circle cx={x} cy={y + 10} r="18" fill="#FFE1A0" opacity="0.35" />
                <path d={`M${x - 5} ${y - 4} h10 l2 4 h-14z`} fill="#B9862F" />
                <path d={`M${x - 7} ${y} h14 l-1 16 h-12z`} fill="#E8955A" />
                <path d={`M${x} ${y} h7 l-1 16 h-6z`} fill="#C8693A" />
                <path d={`M${x - 3} ${y + 4} h4 v8 h-4z`} fill="#FFE7B0" />
              </g>
            ))}
          </g>
        )}
        <path d="M0 214 Q200 176 430 198 T860 178 T1200 168 V300 H0Z" fill={s.dunes[0]} />
        <path d="M0 214 Q120 196 240 196 Q120 206 0 226z" fill="#FFFFFF" opacity="0.25" />
        <g className="sway" style={{ transformOrigin: "120px 230px" }}>
          <path d="M120 236 q-3 -38 3 -66" stroke={s.palm} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M123 170 q-28 -8 -40 8 q20 -9 40 -8z M123 170 q28 -10 42 5 q-20 -6 -42 -5z M123 170 q-8 -22 -28 -21 q16 5 28 21z M123 170 q10 -23 30 -18 q-17 4 -30 18z" fill={s.palm} />
        </g>
        <path d="M0 252 Q260 222 540 242 T1200 226 V300 H0Z" fill={s.dunes[1]} />
        <path d="M0 284 Q320 258 640 274 T1200 264 V300 H0Z" fill={s.dunes[2]} />
        <g>
          <path d="M1060 212 q-2 -30 2 -52" stroke={s.palm} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M1062 160 q-22 -6 -32 6 q16 -7 32 -6z M1062 160 q22 -8 34 4 q-16 -5 -34 -4z M1062 160 q-6 -18 -22 -17 q12 4 22 17z" fill={s.palm} />
        </g>
      </svg>
    </div>
      {/* Phones: a sky band at the top of the page, around the title: the sun or crescent, stars, one cloud,
          a small flock. It scrolls away with the title, so nothing passes behind card text. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[150px] overflow-hidden lg:hidden">
        <SunMoon phase={phase} s={s} className="absolute right-2 top-[max(6px,env(safe-area-inset-top))] h-[88px] w-[88px]" />
        {PHONE_STARS.slice(0, night ? PHONE_STARS.length : 3).map(([x, y, size], i) => (
          <span
            key={i}
            className="sparkle absolute"
            style={{ left: `${x}%`, top: `${y * 2}px`, animationDelay: `${i * 0.5}s` }}
          >
            <Sparkle size={size} color={s.star} halo={s.halo} />
          </span>
        ))}
        <span className="sail absolute left-0 top-[86px]" style={{ animationDuration: "90s", animationDelay: "-30s", opacity: night ? 0.5 : 0.9 }}>
          <Cloud width={150} color={s.cloud} shade={s.shade} />
        </span>
        {s.bird && (
          <span className="fly absolute left-0 top-[58px]" style={{ animationDuration: "26s", animationDelay: "-8s" }}>
            <span className="bob flex gap-2">
              {[0, 1, 2].map((b) => (
                <span key={b} style={{ marginTop: `${(b % 2) * 10}px` }}>
                  <Bird color={s.bird} delay={b * 0.18} />
                </span>
              ))}
            </span>
          </span>
        )}
      </div>

    </>
  );
}
