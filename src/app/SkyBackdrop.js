"use client";

// The page background: a calm sky that follows your local time (fajr, day, maghrib, night) over a band of dunes
// fixed to the bottom of the screen. Scenery only: your reading track lives on Circle home, not here.
// The whole sky has a little life in it: sparkles and drifting clouds by day, pink clouds at fajr,
// birds and the first stars at maghrib, twinkling stars and a rare shooting star at night.
// Original flat drawing for Rufaqa (no people or faces). Like CardArt, the drawing's colors are fixed here.
// The sky stays light at every hour so headings and text on the page stay easy to read.
// All motion stops with Reduce motion (globals.css).

import { useDayPhase } from "./DuneScene";

const SKY = {
  fajr: { sky: "#F8E9E3", sun: "#F7C98E", glow: "#FCE0CB", dunes: ["#F2D7C3", "#EBC4A6", "#E0AF8C"], palm: "#7C8C86", star: "#C9A9B4", cloud: "#FCEFEA" },
  day: { sky: "#EAF3FB", sun: "#FBE1A6", glow: "#FFF0CC", dunes: ["#F1DEC8", "#EACBAA", "#E0B690"], palm: "#5E8A74", star: "#FFFFFF", cloud: "#FFFFFF" },
  evening: { sky: "#FBE7D8", sun: "#F29A6A", glow: "#FAD2B5", dunes: ["#F0CDB2", "#E6B494", "#D99D7A"], palm: "#6A6F5E", star: "#D9A58A", cloud: "#FDF1E8" },
  night: { sky: "#E3E7F3", sun: null, glow: null, dunes: ["#D3D8EC", "#C1C8E2", "#AEB7D8"], palm: "#5D6A8E", star: "#8D99C6", cloud: null },
};

// Where the little things sit in the sky, as % of the screen: [left, top, size].
const SPARKLES = [
  [4, 12, 14], [12, 44, 10], [22, 8, 9], [30, 30, 12], [41, 58, 9], [48, 14, 11], [57, 40, 8],
  [64, 6, 12], [72, 52, 10], [80, 22, 9], [88, 46, 13], [95, 10, 10], [8, 66, 9], [93, 64, 8],
];
const CLOUDS = [[6, 18, 120, "drift"], [70, 34, 90, "drift-slow"], [34, 62, 70, "drift"]];

// A four-point sparkle.
function Sparkle({ size, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20">
      <path d="M10 0 L12.4 7.6 L20 10 L12.4 12.4 L10 20 L7.6 12.4 L0 10 L7.6 7.6Z" fill={color} />
    </svg>
  );
}

function Cloud({ width, color }) {
  return (
    <svg width={width} height={width * 0.4} viewBox="0 0 100 40">
      <path d="M12 36 a12 12 0 0 1 4 -23 a17 17 0 0 1 32 -6 a14 14 0 0 1 25 6 a12 12 0 0 1 15 23z" fill={color} />
      <path d="M12 36 h76 a12 12 0 0 0 -3 -6 h-70 a12 12 0 0 0 -3 6z" fill="#000000" opacity="0.04" />
    </svg>
  );
}

export default function SkyBackdrop() {
  const phase = useDayPhase();
  const s = SKY[phase];
  const night = phase === "night";
  const evening = phase === "evening";
  // How many sparkles show: a few by day, more as it gets dark.
  const shown = { day: 8, fajr: 6, evening: 9, night: SPARKLES.length }[phase];

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ background: s.sky }}>
      {/* sparkles and stars across the whole sky */}
      {SPARKLES.slice(0, shown).map(([x, y, size], i) => (
        <span
          key={i}
          className="twinkle absolute"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i % 6) * 0.6}s`, opacity: night ? 1 : 0.8 }}
        >
          <Sparkle size={night ? size : size * 0.9} color={s.star} />
        </span>
      ))}

      {/* clouds drift slowly by day and at fajr; birds cross at maghrib */}
      {s.cloud &&
        !evening &&
        CLOUDS.map(([x, y, w, motion], i) => (
          <span key={i} className={`${motion} absolute`} style={{ left: `${x}%`, top: `${y}%` }}>
            <Cloud width={w} color={s.cloud} />
          </span>
        ))}
      {evening && (
        <span className="drift absolute left-[18%] top-[22%]">
          <svg width="90" height="30" viewBox="0 0 90 30" fill="none" stroke="#B9826A" strokeWidth="2" strokeLinecap="round">
            <path d="M4 14 q6 -7 12 0 q6 -7 12 0" />
            <path d="M40 6 q5 -6 10 0 q5 -6 10 0" />
            <path d="M64 20 q4 -5 8 0 q4 -5 8 0" />
          </svg>
        </span>
      )}
      {night && (
        // A rare shooting star, now and then.
        <span className="shoot absolute left-[30%] top-[12%]">
          <svg width="120" height="40" viewBox="0 0 120 40">
            <path d="M2 38 L112 6" stroke="#B5BEDF" strokeWidth="2" strokeLinecap="round" />
            <circle cx="113" cy="6" r="3" fill="#8D99C6" />
          </svg>
        </span>
      )}

      {/* the sun (or the crescent at night), whole, in the top right of the sky; low and small on phones */}
      <span className="absolute bottom-[130px] right-5 lg:bottom-auto lg:right-[5%] lg:top-[9%]">
        <svg className="h-[64px] w-[64px] lg:h-[150px] lg:w-[150px]" viewBox="0 0 150 150">
          {s.sun ? (
            <>
              <circle cx="75" cy="75" r="72" fill={s.glow} opacity="0.7" />
              <circle cx="75" cy="75" r="52" fill={s.glow} />
              <circle cx="75" cy="75" r="38" fill={s.sun} />
              <path d="M75 37 a38 38 0 0 1 0 76z" fill="#000000" opacity="0.05" />
              {phase === "fajr" && <path d="M40 30 a14 14 0 1 0 12 20 a11 11 0 1 1 -12 -20z" fill="#E9C9C2" />}
            </>
          ) : (
            <>
              <circle cx="75" cy="75" r="62" fill="#F2CF7E" opacity="0.14" />
              <path d="M88 28 a50 50 0 1 0 42 72 a40 40 0 1 1 -42 -72z" fill="#F2CF7E" />
            </>
          )}
        </svg>
      </span>

      {/* the dunes along the bottom, with palms; lanterns at maghrib and night */}
      <svg
        className="absolute inset-x-0 bottom-0 h-[150px] w-full opacity-80 lg:h-[300px] lg:opacity-100"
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
  );
}
