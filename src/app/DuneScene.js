// Dunes at dawn: the drawing behind the reading track (Circle home and the welcome screen).
// A crescent or sun, three dunes, two palms, and a dotted path: the juz you're reading.
// The sky follows your local time (fajr, day, evening, night); the colors for each are in globals.css
// under [data-sky]. Motion is gentle (twinkling stars, a swaying palm, the read path drawing in) and
// turns off with "Reduce motion".
// Friends' initials are placed on the path by the caller with pathPoint(). All shapes are drawn for Rufaqa
// (no outside artwork), and every color is a theme token (--sky, --dune1..3, --moon, --palm).

import { useEffect, useId, useState } from "react";

const W = 300;
const H = 190;
const ARCH_RY = 96; // height of the round arch top when there's extra sky

// The path as two cubic curves (start bottom-left, end top-right). Same curve as the dotted line below.
const SEGMENTS = [
  [[16, 168], [78, 124], [120, 146], [160, 126]],
  [[160, 126], [200, 106], [248, 96], [286, 104]],
];
const PATH_D = "M16,168 C78,124 120,146 160,126 C200,106 248,96 286,104";

function bezier([p0, p1, p2, p3], t) {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
}

// Sample the path once, so points are spaced by real distance along it (not by curve parameter).
const SAMPLES = (() => {
  const pts = [];
  for (const seg of SEGMENTS) for (let i = 0; i <= 60; i++) pts.push(bezier(seg, i / 60));
  let total = 0;
  const out = [{ x: pts[0][0], y: pts[0][1], d: 0 }];
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    out.push({ x: pts[i][0], y: pts[i][1], d: total });
  }
  return out.map((p) => ({ ...p, d: p.d / total }));
})();

// A spot on the path, 0..100 (% of the juz), in drawing units.
function pointAt(percent) {
  const f = Math.min(1, Math.max(0, percent / 100));
  const i = SAMPLES.findIndex((p) => p.d >= f);
  const b = SAMPLES[Math.max(1, i)];
  const a = SAMPLES[Math.max(0, i - 1)];
  const k = b.d === a.d ? 0 : (f - a.d) / (b.d - a.d);
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}

// The same spot as CSS percentages, for markers placed over the drawing.
// sky: the same extra sky height given to DuneScene, so markers stay on the path.
export function pathPoint(percent, sky = 0) {
  const { x, y } = pointAt(percent);
  return { left: `${(x / W) * 100}%`, top: `${((y + sky) / (H + sky)) * 100}%` };
}

// The read stretch of the path, from the start to `percent`, as its own line.
function readPath(percent) {
  const f = percent / 100;
  const end = pointAt(percent);
  const pts = SAMPLES.filter((p) => p.d < f).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  return `M${pts.join(" L")} L${end.x.toFixed(1)},${end.y.toFixed(1)}`;
}

// The time of day from your phone's clock, by hour (not prayer times): fajr 4–7, day 7–17, evening 17–20, night.
export function dayPhase(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h >= 4 && h < 7) return "fajr";
  if (h >= 7 && h < 17) return "day";
  if (h >= 17 && h < 20) return "evening";
  return "night";
}

// The phase, checked once a minute. Starts as "day" so the server and the first render match.
export function useDayPhase() {
  const [phase, setPhase] = useState("day");
  useEffect(() => {
    const check = () => setPhase(dayPhase());
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, []);
  return phase;
}

function Sparkle({ x, y, r = 4, delay = 0 }) {
  const s = r * 0.3;
  return <path className="twinkle" style={{ animationDelay: `${delay}s` }} d={`M${x},${y - r} L${x + s},${y - s} L${x + r},${y} L${x + s},${y + s} L${x},${y + r} L${x - s},${y + s} L${x - r},${y} L${x - s},${y - s}Z`} fill="#fff" />;
}

function Palm({ x, y, h, sway }) {
  return (
    <g fill="var(--palm)" className={sway ? "sway" : undefined}>
      <rect x={x - 1.5} y={y} width="3" height={h} rx="1.5" />
      <path d={`M${x},${y + 1} q-14,-4 -22,6 q12,-3 22,-6Z M${x},${y + 1} q14,-6 24,3 q-12,-2 -24,-3Z M${x},${y + 1} q-6,-12 -18,-12 q10,4 18,12Z M${x},${y + 1} q6,-13 18,-11 q-10,3 -18,11Z`} />
    </g>
  );
}

// progress: how far you've read (0..100), drawn as a solid stretch of path behind the dots.
// sky: extra sky above the dunes, in drawing units (the welcome card uses it for a taller, rounder arch).
// marks: spots (0..100) where the caller puts a marker on the path (the quarter stars); the dots
//   leave a small clean gap around each one.
export default function DuneScene({ label, progress = 0, sky = 0, marks = [], children }) {
  const done = Math.min(100, Math.max(0, progress));
  const gapId = useId();
  const phase = useDayPhase();
  const crescent = phase === "fajr" || phase === "night";
  const lift = Math.round(sky * 0.55); // the moon rises into the extra sky
  return (
    <div role="img" aria-label={label} data-sky={phase} className="relative w-full" style={{ aspectRatio: `${W} / ${H + sky}` }}>
      <svg aria-hidden="true" viewBox={`0 ${-sky} ${W} ${H + sky}`} className="absolute inset-0 h-full w-full">
        <defs>
          {/* An arch, like a window onto the desert. */}
          <clipPath id="dune-arch">
            {sky ? (
              // With extra sky: a round window arch (half an ellipse on straight sides).
              <path d={`M0,${H} L0,${ARCH_RY + 4 - sky} A${W / 2},${ARCH_RY} 0 0 1 ${W},${ARCH_RY + 4 - sky} L${W},${H} Z`} />
            ) : (
              <path d={`M0,${H} L0,70 Q0,4 ${W / 2},4 Q${W},4 ${W},70 L${W},${H} Z`} />
            )}
          </clipPath>
          {/* Clear gaps in the dots around each marker. A zero-length line with a round cap is a disc,
              and a non-scaling stroke keeps it the same size on screen as the marker. */}
          {marks.length > 0 && (
            <mask id={gapId} maskUnits="userSpaceOnUse" x="0" y={-sky} width={W} height={H + sky}>
              <rect x="0" y={-sky} width={W} height={H + sky} fill="#fff" />
              <path
                d={marks.map((m) => { const { x, y } = pointAt(m); return `M${x.toFixed(1)},${y.toFixed(1)} h0`; }).join(" ")}
                stroke="#000"
                strokeWidth="17"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </mask>
          )}
        </defs>
        <g clipPath="url(#dune-arch)">
          <rect y={-sky} width={W} height={H + sky} fill="var(--sky)" />
          {/* A crescent at fajr and night, the sun by day and in the evening. */}
          <circle cx="234" cy={(phase === "evening" ? 70 : 48) - lift} r="19" fill="var(--moon)" />
          {crescent && <circle cx="243" cy={41 - lift} r="17" fill="var(--sky)" />}
          <g style={{ opacity: "var(--stars, 0.85)" }}>
            <Sparkle x={60} y={38} />
            <Sparkle x={98} y={60} r={3} delay={1.2} />
            <Sparkle x={176} y={28} delay={2.1} />
            <Sparkle x={148} y={54} r={3} delay={0.6} />
            <Sparkle x={272} y={84} r={3} delay={1.7} />
            <Sparkle x={120} y={20} r={2.5} delay={2.6} />
            {sky > 0 && (
              <>
                <Sparkle x={92} y={14 - sky * 0.6} delay={0.9} />
                <Sparkle x={196} y={10 - sky * 0.7} r={3} delay={1.9} />
                <Sparkle x={150} y={4 - sky * 0.4} r={2.5} delay={0.3} />
              </>
            )}
          </g>
          <path d={`M0,116 Q70,88 140,106 T${W},94 L${W},${H} L0,${H}Z`} fill="var(--dune1)" />
          <Palm x={40} y={86} h={30} sway />
          <Palm x={262} y={78} h={26} />
          <path d={`M0,140 Q90,114 170,130 T${W},124 L${W},${H} L0,${H}Z`} fill="var(--dune2)" />
          <path d={`M0,166 Q110,146 200,160 T${W},156 L${W},${H} L0,${H}Z`} fill="var(--dune3)" />
          {/* The juz as a path: dotted ahead, solid where you've read. */}
          {/* Strokes keep their screen size (non-scaling), so the dots stay small and even on a wide laptop card. */}
          <path
            d={PATH_D}
            fill="none"
            stroke="#fff"
            strokeOpacity="0.9"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="0.1 9"
            vectorEffect="non-scaling-stroke"
            mask={marks.length > 0 ? `url(#${gapId})` : undefined}
          />
          {/* The read stretch is its own line (dashes on a non-scaling stroke are measured on screen,
              so a dash can't stand for "done %"). It wipes in from the left, as the path runs left to right. */}
          {done > 0 && (
            <path
              d={readPath(done)}
              fill="none"
              stroke="var(--gold)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="draw-in"
            />
          )}
          {/* A small flag where the juz ends. */}
          <g transform="translate(284 78)">
            <rect width="2" height="26" fill="var(--pole, var(--ink))" />
            <path d="M2,0 L17,5 L2,10Z" fill="var(--gold)" />
          </g>
        </g>
      </svg>
      {children}
    </div>
  );
}
