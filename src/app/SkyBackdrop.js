"use client";

// The page background: a calm sky that follows your local time (fajr, day, maghrib, night) over a band of dunes
// fixed to the bottom of the screen. Scenery only: your reading track lives on Circle home, not here.
// Original flat drawing for Rufaqa (no people or faces). Like CardArt, the drawing's colors are fixed here.
// The sky stays light at every hour so headings and text on the page stay easy to read.

import { useDayPhase } from "./DuneScene";

const SKY = {
  fajr: { sky: "#F8E9E3", sun: "#F7C98E", glow: "#FCE0CB", sunY: 150, dunes: ["#F2D7C3", "#EBC4A6", "#E0AF8C"], palm: "#7C8C86" },
  day: { sky: "#EAF3FB", sun: "#FBE1A6", glow: "#FFF0CC", sunY: 70, dunes: ["#F1DEC8", "#EACBAA", "#E0B690"], palm: "#5E8A74" },
  evening: { sky: "#FBE7D8", sun: "#F29A6A", glow: "#FAD2B5", sunY: 160, dunes: ["#F0CDB2", "#E6B494", "#D99D7A"], palm: "#6A6F5E" },
  night: { sky: "#E3E7F3", sun: null, glow: null, sunY: 70, dunes: ["#D3D8EC", "#C1C8E2", "#AEB7D8"], palm: "#5D6A8E" },
};

export default function SkyBackdrop() {
  const phase = useDayPhase();
  const s = SKY[phase];
  const night = phase === "night";
  const evening = phase === "evening";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10" style={{ background: s.sky }}>
      <svg
        className="absolute inset-x-0 bottom-0 h-[150px] w-full opacity-70 lg:h-[300px] lg:opacity-100"
        viewBox="0 0 1200 300"
        preserveAspectRatio="xMidYMax slice"
      >
        {/* sun, or a crescent and stars at night */}
        {s.sun && (
          <>
            <circle cx="1010" cy={s.sunY} r="70" fill={s.glow} opacity="0.7" />
            <circle cx="1010" cy={s.sunY} r="40" fill={s.sun} />
          </>
        )}
        {night && (
          <>
            <path d="M1024 40 a40 40 0 1 0 34 58 a32 32 0 1 1 -34 -58z" fill="#F2CF7E" />
            {[[180, 50], [340, 96], [520, 36], [700, 80], [860, 30], [260, 140], [1120, 120]].map(([x, y], i) => (
              <circle key={i} className="twinkle" style={{ animationDelay: `${i * 0.5}s` }} cx={x} cy={y} r="2.2" fill="#8D99C6" />
            ))}
          </>
        )}
        {phase === "fajr" && <path d="M1000 60 a20 20 0 1 0 17 29 a16 16 0 1 1 -17 -29z" fill="#E9C9C2" />}
        {(night || evening) && (
          // A string of lanterns: lit at maghrib and through the night.
          <g opacity={night ? 1 : 0.75}>
            <path d="M380 0 Q560 92 740 0" stroke="#A39AB4" strokeWidth="1.2" fill="none" />
            {[[452, 40], [560, 52], [668, 40]].map(([x, y]) => (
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

        {/* the dunes, back to front, each with a lit face */}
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
