// Dunes at dawn: the drawing behind the reading track (Circle home and the welcome screen).
// A crescent fading into morning, three dunes, two palms, and a dotted path: the juz you're reading.
// Friends' initials are placed on the path by the caller with pathPoint(). All shapes are drawn for Rufaqa
// (no outside artwork), and every color is a theme token (--sky, --dune1..3, --moon, --palm).

const W = 300;
const H = 190;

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

// A spot on the path, 0..100 (% of the juz), as CSS percentages for absolutely placed markers.
export function pathPoint(percent) {
  const f = Math.min(1, Math.max(0, percent / 100));
  const i = SAMPLES.findIndex((p) => p.d >= f);
  const b = SAMPLES[Math.max(1, i)];
  const a = SAMPLES[Math.max(0, i - 1)];
  const k = b.d === a.d ? 0 : (f - a.d) / (b.d - a.d);
  const x = a.x + (b.x - a.x) * k;
  const y = a.y + (b.y - a.y) * k;
  return { left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` };
}

function Sparkle({ x, y, r = 4 }) {
  const s = r * 0.3;
  return <path d={`M${x},${y - r} L${x + s},${y - s} L${x + r},${y} L${x + s},${y + s} L${x},${y + r} L${x - s},${y + s} L${x - r},${y} L${x - s},${y - s}Z`} fill="#fff" />;
}

function Palm({ x, y, h }) {
  return (
    <g fill="var(--palm)">
      <rect x={x - 1.5} y={y} width="3" height={h} rx="1.5" />
      <path d={`M${x},${y + 1} q-14,-4 -22,6 q12,-3 22,-6Z M${x},${y + 1} q14,-6 24,3 q-12,-2 -24,-3Z M${x},${y + 1} q-6,-12 -18,-12 q10,4 18,12Z M${x},${y + 1} q6,-13 18,-11 q-10,3 -18,11Z`} />
    </g>
  );
}

// progress: how far you've read (0..100), drawn as a solid stretch of path behind the dots.
export default function DuneScene({ label, progress = 0, children }) {
  const done = Math.min(100, Math.max(0, progress));
  return (
    <div role="img" aria-label={label} className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full">
        <defs>
          {/* An arch, like a window onto the desert. */}
          <clipPath id="dune-arch">
            <path d={`M0,${H} L0,70 Q0,4 ${W / 2},4 Q${W},4 ${W},70 L${W},${H} Z`} />
          </clipPath>
        </defs>
        <g clipPath="url(#dune-arch)">
          <rect width={W} height={H} fill="var(--sky)" />
          {/* The crescent fading into morning. */}
          <circle cx="234" cy="48" r="19" fill="var(--moon)" />
          <circle cx="243" cy="41" r="17" fill="var(--sky)" />
          <Sparkle x={60} y={38} />
          <Sparkle x={98} y={60} r={3} />
          <Sparkle x={176} y={28} />
          <Sparkle x={148} y={54} r={3} />
          <Sparkle x={272} y={84} r={3} />
          <path d={`M0,116 Q70,88 140,106 T${W},94 L${W},${H} L0,${H}Z`} fill="var(--dune1)" />
          <Palm x={40} y={86} h={30} />
          <Palm x={262} y={78} h={26} />
          <path d={`M0,140 Q90,114 170,130 T${W},124 L${W},${H} L0,${H}Z`} fill="var(--dune2)" />
          <path d={`M0,166 Q110,146 200,160 T${W},156 L${W},${H} L0,${H}Z`} fill="var(--dune3)" />
          {/* The juz as a path: dotted ahead, solid where you've read. */}
          <path d={PATH_D} pathLength="100" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="0.4 2.6" />
          {done > 0 && (
            <path d={PATH_D} pathLength="100" fill="none" stroke="var(--gold)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${done} 100`} />
          )}
          {/* A small flag where the juz ends. */}
          <g transform="translate(284 78)">
            <rect width="2" height="26" fill="var(--ink)" />
            <path d="M2,0 L17,5 L2,10Z" fill="var(--gold)" />
          </g>
        </g>
      </svg>
      {children}
    </div>
  );
}
