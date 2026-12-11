"use client";

// The Read tab: your circle's juz first, then every juz and every surah.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getCurrentCircleId, loadCircle, loadReflections } from "@/lib/circle";
import { READ_DAYS, TAFSIR_SEEN, todayKey } from "@/lib/private";
import BottomNav from "../BottomNav";
import { useT } from "@/lib/lang";

export default function QuranHome({ index }) {
  const [mine, setMine] = useState(null); // { juz, verseKey, done, total, circle }
  const [finished, setFinished] = useState([]); // juz you've finished in your circle
  const [view, setView] = useState("juz");
  const [query, setQuery] = useState("");
  const [reflected, setReflected] = useState([]); // ayat your circle reflected on: [{ key, names, body }]
  const [recent, setRecent] = useState([]); // juz and surahs you started on this device: [{ place, key }]
  const [week, setWeek] = useState(null); // { days: [true, false, ...], tafsir }
  const { t, ar } = useT();

  // Your own reading on this device (private): recently read places and this week's days.
  useEffect(() => {
    const list = (k) => {
      try {
        const v = JSON.parse(localStorage.getItem(k) ?? "[]");
        return Array.isArray(v) ? v : [];
      } catch {
        return []; // an older or broken saved value: treat as empty
      }
    };
    const read = new Set(list(READ_DAYS));
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + i);
      return { key: todayKey(d), at: d.getTime() };
    });
    const spots = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith("rufaqa:spot:")) spots.push({ place: k.slice(12), key: localStorage.getItem(k) });
    }
    // Only places this version knows ("juz:5", "surah:67") with a real ayah ("4:28"); older saved spots are skipped.
    const valid = ({ place, key }) => {
      const m = /^(juz|surah):(\d+)$/.exec(place);
      if (!m || !/^\d+:\d+$/.test(key ?? "")) return false;
      const n = Number(m[2]);
      return m[1] === "juz" ? n >= 1 && n <= 30 : n >= 1 && n <= 114;
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setRecent(spots.filter(valid).slice(0, 3));
    setWeek({ days: days.map((d) => ({ ...d, on: read.has(d.key) })), tafsir: list(TAFSIR_SEEN).length });
  }, []);

  useEffect(() => {
    const id = getCurrentCircleId();
    if (!id) return;
    // Ayat your circle reflected on, newest first, one row per ayah (their own words, never AI).
    loadReflections(id)
      .then((all) => {
        const byKey = new Map();
        for (const r of all) {
          if (!r.verse_key) continue;
          const row = byKey.get(r.verse_key) ?? { key: r.verse_key, names: [], body: r.body };
          if (!row.names.includes(r.name)) row.names.push(r.name);
          byKey.set(r.verse_key, row);
        }
        setReflected([...byKey.values()].slice(0, 4));
      })
      .catch(() => {});
    loadCircle(id)
      .then(({ circle, members, myFinished }) => {
        const me = members.find((m) => m.isMe);
        if (me) setMine({ ...me, circle: circle.name });
        setFinished(myFinished ?? []);
      })
      .catch(() => {});
  }, []);

  const surahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.surahs;
    return index.surahs.filter(
      (s) => s.name.toLowerCase().includes(q) || s.meaning?.toLowerCase().includes(q) || String(s.id) === q || s.arabic.includes(query.trim())
    );
  }, [query, index.surahs]);

  // "67:9" -> its place in the whole Quran, to measure progress inside a juz or surah.
  const idOf = (key) => {
    const [su, ay] = key.split(":").map(Number);
    return index.surahs[su - 1].offset + ay;
  };
  const recentRow = ({ place, key }) => {
    const [kind, n] = place.split(":");
    if (kind === "juz") {
      const j = index.juz[n - 1];
      return { href: `/read/juz/${n}`, name: t("Juz {n}", { n }), sub: label(j), part: (idOf(key) - j.firstId + 1) / j.count };
    }
    const su = index.surahs[n - 1];
    return { href: `/read/surah/${n}`, name: ar ? su.arabic : su.name, sub: t("Surah {n}", { n }), part: Number(key.split(":")[1]) / su.count };
  };

  // In Arabic, the surahs' Arabic names from the Quran Foundation API.
  const label = (j) => {
    const nameOf = (id) => (ar ? index.surahs[id - 1].arabic : index.surahs[id - 1].name);
    const first = nameOf(j.surahs[0]);
    const last = nameOf(j.surahs[j.surahs.length - 1]);
    return first === last ? first : t("{from} to {to}", { from: first, to: last });
  };

  return (
    <main data-wide className="flex flex-col pb-24">
      <BottomNav active="/read" />
      {/* On a computer: your juz card stays on the left while the list scrolls on the right. */}
      <div className="lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-6">
      <div className="flex flex-col">
      <h1 className="font-serif text-[31px] leading-tight">{t("The Quran")}</h1>
      <p className="mt-1 text-[13px] text-muted">{t("Read any juz or surah, one ayah at a time, with translation and tafsir.")}</p>

      {mine && (
        // Your circle's juz: a small dune scene in lagoon blue, the details on the front dune (like Circle home).
        <Link href={`/read/juz/${mine.juz}`} className="mt-4 flex flex-col overflow-hidden rounded-[22px] text-white">
          <span className="relative block h-[118px] bg-vote">
            <svg aria-hidden="true" className="absolute inset-0 h-full w-full rtl:-scale-x-100" viewBox="0 0 330 118" preserveAspectRatio="xMaxYMax slice">
              <circle cx="276" cy="32" r="14" fill="#FFE1A0" />
              <circle cx="222" cy="20" r="1.3" fill="#fff" />
              <circle cx="248" cy="50" r="1" fill="#fff" />
              <circle cx="190" cy="40" r="1" fill="#fff" />
              <path d="M0 94 Q90 74 180 88 T330 80 V118 H0Z" fill="#F0CDA8" />
              <rect x="294" y="58" width="3" height="28" rx="1.5" fill="#4E7A69" />
              <path d="M295.5 60 q-11 -3 -16 4 q8 -3 16 -4z M295.5 60 q11 -4 17 3 q-8 -2 -17 -3z M295.5 60 q-4 -10 -13 -10 q7 3 13 10z M295.5 60 q4 -11 13 -9 q-7 2 -13 9z" fill="#3F6B5A" />
              <path d="M0 108 Q110 96 220 104 T330 100 V118 H0Z" fill="#E3AE82" />
            </svg>
            <span className="relative flex flex-col px-[18px] pt-3.5">
              <span className="text-xs text-votesub">{mine.circle} · {t("your circle's juz")}</span>
              <span className="font-serif text-[24px] leading-tight">
                {t("Juz {n}", { n: mine.juz })} <span className="font-sans text-[13px] text-votesub">{label(index.juz[mine.juz - 1])}</span>
              </span>
            </span>
          </span>
          <span className="flex flex-col gap-2 bg-dune3 px-[18px] pb-[18px] pt-1 text-sceneink">
            <span className="flex justify-between text-xs text-scenesub">
              <span>{t("{pct}% read", { pct: Math.round((mine.done / mine.total) * 100) })}</span>
              <span>{t("{n} of {total} ayat", { n: mine.done, total: mine.total })}</span>
            </span>
            <span className="h-1.5 overflow-hidden rounded-full bg-dune1">
              <span className="block h-full rounded-full bg-teal" style={{ width: `${Math.max(2, (mine.done / mine.total) * 100)}%` }} />
            </span>
            <span className="mt-1 flex min-h-[46px] items-center justify-center rounded-xl bg-teal text-[15px] font-bold text-white">
              {mine.done === 0 ? t("Start Juz {n}", { n: mine.juz }) : mine.done === mine.total ? t("Read it again") : t("Continue after {key}", { key: mine.verseKey })}
            </span>
          </span>
        </Link>
      )}

      {/* Your circle's reflected ayat, recently read and your week (on a computer, the left column). */}
      <div className="mt-3 flex flex-col gap-3">
        {reflected.length > 0 && (
          <section className="flex flex-col gap-2 rounded-[20px] border border-paperline bg-paper p-4">
            <span className="flex flex-col">
              <span className="font-serif text-[17px] text-goldink">{t("Ayat your circle reflected on")}</span>
              <span className="text-xs text-goldink/75">{t("Tap one to open its surah")}</span>
            </span>
            {reflected.map((r) => (
              <Link key={r.key} href={`/read/surah/${r.key.split(":")[0]}`} className="tap flex min-h-11 items-center gap-2.5 rounded-xl bg-card px-2.5 py-2">
                <span className="flex-shrink-0 rounded-full bg-teal px-2 py-0.5 text-[11px] font-bold text-white">{r.key}</span>
                <span dir="auto" className="min-w-0 flex-1 truncate text-[13px] text-body">&ldquo;{r.body}&rdquo;</span>
                <span className="flex-shrink-0 text-[11px] text-goldink">{r.names.length > 1 ? t("{n} friends", { n: r.names.length }) : r.names[0]}</span>
              </Link>
            ))}
          </section>
        )}

        {recent.length > 0 && (
          <section className="flex flex-col gap-1 rounded-[20px] border border-line bg-card p-4">
            <span className="font-serif text-[17px]">{t("Recently read")}</span>
            {recent.map((x) => {
              const r = recentRow(x);
              return (
                <Link key={x.place} href={r.href} className="tap flex flex-col gap-1.5 py-2">
                  <span className="flex items-baseline justify-between gap-2 text-[13px]">
                    <span className="truncate"><span className="font-semibold">{r.name}</span> <span className="text-muted">· {r.sub}</span></span>
                    <span className="flex-shrink-0 font-bold text-teal">{x.key}</span>
                  </span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-goldsoft">
                    <span className="block h-full rounded-full bg-gold" style={{ width: `${Math.min(100, Math.max(3, r.part * 100))}%` }} />
                  </span>
                </Link>
              );
            })}
          </section>
        )}

        {week && (
          <section className="flex flex-col gap-2 rounded-[20px] bg-khatm p-4 text-white">
            <span className="font-serif text-[17px]">{t("Your week")}</span>
            <span className="grid grid-cols-7 gap-1.5">
              {week.days.map((d, i) => (
                <span key={d.key} className="flex flex-col items-center gap-1 text-[10px] text-khatmsub">
                  <span
                    className={`h-6 w-full rounded-md ${d.on ? "bg-white" : i === 6 ? "border-[1.5px] border-dashed border-white/80" : "bg-white/25"}`}
                  />
                  {new Date(d.at).toLocaleDateString(ar ? "ar" : "en", { weekday: ar ? "short" : "narrow" })}
                </span>
              ))}
            </span>
            <span className="text-xs text-khatmsub">
              {t("{n} of 7 days read", { n: week.days.filter((d) => d.on).length })} ·{" "}
              {t(week.tafsir === 1 ? "1 tafsir passage opened" : "{n} tafsir passages opened", { n: week.tafsir })}
            </span>
          </section>
        )}
      </div>

      </div>
      <div className="flex flex-col">
      <div role="tablist" aria-label={t("Browse by")} className="mt-5 flex gap-1.5 self-start rounded-full bg-readtint p-1 lg:mt-0">
        {[["juz", "Juz"], ["surah", "Surah"]].map(([v, l]) => (
          <button
            key={v}
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`tap min-h-9 rounded-full px-4 text-[13px] ${view === v ? "bg-khatm font-bold text-white" : "font-semibold text-goldink"}`}
          >
            {t(l)}
          </button>
        ))}
      </div>

      {view === "juz" ? (
        <ul className="mt-3 flex flex-col rounded-[18px] border border-line bg-card px-3.5">
          {index.juz.map((j) => {
            const current = mine?.juz === j.number;
            const done = finished.includes(j.number) && !current;
            return (
              <li key={j.number} className={`border-b border-chip last:border-b-0 ${current ? "-mx-3.5 bg-tealsoft px-3.5" : ""}`}>
                <Link href={`/read/juz/${j.number}`} className="flex min-h-[58px] items-center gap-3">
                  {current ? <Ring n={j.number} part={mine.done / mine.total} /> : <Num n={j.number} done={done} />}
                  <span className="flex min-w-0 flex-grow flex-col">
                    <span className="text-sm font-semibold">
                      {t("Juz {n}", { n: j.number })}
                      {current && <span className="ms-1.5 text-xs font-semibold text-teal">{t("Your circle")}</span>}
                    </span>
                    <span className="truncate text-xs text-muted">
                      {label(j)}
                      {current && mine.verseKey && ` · ${t("at {key}", { key: mine.verseKey })}`}
                    </span>
                  </span>
                  {done ? (
                    <span className="rounded-full bg-goldsoft px-2 py-0.5 text-[11px] font-bold text-goldink">{t("Finished")}</span>
                  ) : (
                    <span className="text-xs text-subtle">{t("{n} ayat", { n: j.count })}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Search by name or number")}
            aria-label={t("Search surahs")}
            className="mt-3 min-h-12 rounded-xl border border-line bg-card px-4 text-sm outline-none focus:border-teal"
          />
          <ul className="mt-3 flex flex-col rounded-[18px] border border-line bg-card px-3.5">
            {surahs.map((s) => (
              <li key={s.id} className="border-b border-chip last:border-b-0">
                <Link href={`/read/surah/${s.id}`} className="flex min-h-[58px] items-center gap-3">
                  <Num n={s.id} />
                  <span className="flex min-w-0 flex-grow flex-col">
                    <span className="text-sm font-semibold">{ar ? `سورة ${s.arabic}` : s.name}</span>
                    <span className="truncate text-xs text-muted">
                      {ar ? t("{n} ayat", { n: s.count }) : `${s.meaning} · ${s.count} ayat`}
                    </span>
                  </span>
                  {!ar && (
                    <span dir="rtl" lang="ar" className="font-arabic text-lg text-ink">
                      {s.arabic}
                    </span>
                  )}
                </Link>
              </li>
            ))}
            {surahs.length === 0 && <li className="py-4 text-sm text-muted">{t("No surah matches “{query}”.", { query })}</li>}
          </ul>
        </>
      )}
      <p className="mt-3 text-center text-xs text-subtle">{t("Text, translation and tafsir from the Quran Foundation API.")}</p>
      </div>
      </div>
    </main>
  );
}

// A juz number; finished ones turn moon gold with a check.
function Num({ n, done }) {
  return (
    <span
      aria-label={done ? `Juz ${n}, finished` : undefined}
      className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
        done ? "bg-moon text-goldink" : "bg-chip text-teal"
      }`}
    >
      {done ? (
        <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
      ) : (
        n
      )}
    </span>
  );
}

// Your circle's juz: a ring showing how far you've read.
function Ring({ n, part }) {
  const c = 2 * Math.PI * 15;
  return (
    <svg aria-hidden="true" width="36" height="36" viewBox="0 0 36 36" className="flex-shrink-0">
      <circle cx="18" cy="18" r="15" fill="var(--card)" stroke="var(--tealline)" strokeWidth="3" />
      <circle cx="18" cy="18" r="15" fill="none" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${Math.max(0.02, part) * c} ${c}`} transform="rotate(-90 18 18)" />
      <text x="18" y="22" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--teal)">{n}</text>
    </svg>
  );
}
