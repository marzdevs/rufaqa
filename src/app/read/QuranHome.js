"use client";

// The Read tab: your circle's juz first, then every juz and every surah.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getCurrentCircleId, loadCircle } from "@/lib/circle";
import BottomNav from "../BottomNav";

export default function QuranHome({ index }) {
  const [mine, setMine] = useState(null); // { juz, verseKey, done, total, circle }
  const [view, setView] = useState("juz");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const id = getCurrentCircleId();
    if (!id) return;
    loadCircle(id)
      .then(({ circle, members }) => {
        const me = members.find((m) => m.isMe);
        if (me) setMine({ ...me, circle: circle.name });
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

  const label = (j) => {
    const first = index.surahs[j.surahs[0] - 1].name;
    const last = index.surahs[j.surahs[j.surahs.length - 1] - 1].name;
    return first === last ? first : `${first} to ${last}`;
  };

  return (
    <main className="flex flex-col pb-24">
      <BottomNav active="/read" />
      <h1 className="font-serif text-[31px] leading-tight">The Quran</h1>
      <p className="mt-1 text-[13px] text-muted">Read any juz or surah, one ayah at a time, with translation and tafsir.</p>

      {mine && (
        <Link href={`/read/juz/${mine.juz}`} className="mt-4 flex flex-col gap-2.5 rounded-[22px] bg-teal p-[18px] text-white">
          <span className="flex items-baseline justify-between gap-2">
            <span className="text-xs text-[#BFE0DC]">{mine.circle}</span>
            <span className="text-xs text-[#BFE0DC]">{mine.done} of {mine.total} ayat</span>
          </span>
          <span className="text-[21px] font-bold leading-tight">Juz {mine.juz}</span>
          <span className="-mt-1.5 text-[13px] text-[#D7ECE9]">{label(index.juz[mine.juz - 1])}</span>
          <span className="h-1.5 overflow-hidden rounded-full bg-[#2A7A7E]">
            <span className="block h-full rounded-full bg-gold" style={{ width: `${(mine.done / mine.total) * 100}%` }} />
          </span>
          <span className="mt-1 flex min-h-[46px] items-center justify-center rounded-full bg-white text-[15px] font-bold text-teal">
            {mine.done === 0 ? `Start Juz ${mine.juz}` : mine.done === mine.total ? "Read it again" : `Continue after ${mine.verseKey}`}
          </span>
        </Link>
      )}

      <div role="tablist" aria-label="Browse by" className="mt-5 flex gap-1.5 self-start rounded-full bg-[#F0EAE0] p-1">
        {[["juz", "Juz"], ["surah", "Surah"]].map(([v, l]) => (
          <button
            key={v}
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`min-h-9 rounded-full px-4 text-[13px] ${view === v ? "bg-white font-bold text-ink" : "font-semibold text-muted"}`}
          >
            {l}
          </button>
        ))}
      </div>

      {view === "juz" ? (
        <ul className="mt-3 flex flex-col rounded-[18px] border border-line bg-white px-3.5">
          {index.juz.map((j) => (
            <li key={j.number} className="border-b border-[#F0EAE0] last:border-b-0">
              <Link href={`/read/juz/${j.number}`} className="flex min-h-[58px] items-center gap-3">
                <Num n={j.number} on={mine?.juz === j.number} />
                <span className="flex min-w-0 flex-grow flex-col">
                  <span className="text-sm font-semibold">
                    Juz {j.number}
                    {mine?.juz === j.number && <span className="ml-1.5 text-xs font-semibold text-teal">Your circle</span>}
                  </span>
                  <span className="truncate text-xs text-muted">{label(j)}</span>
                </span>
                <span className="text-xs text-[#6B7C80]">{j.count} ayat</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or number"
            aria-label="Search surahs"
            className="mt-3 min-h-12 rounded-full border border-line bg-white px-4 text-sm outline-none focus:border-teal"
          />
          <ul className="mt-3 flex flex-col rounded-[18px] border border-line bg-white px-3.5">
            {surahs.map((s) => (
              <li key={s.id} className="border-b border-[#F0EAE0] last:border-b-0">
                <Link href={`/read/surah/${s.id}`} className="flex min-h-[58px] items-center gap-3">
                  <Num n={s.id} />
                  <span className="flex min-w-0 flex-grow flex-col">
                    <span className="text-sm font-semibold">{s.name}</span>
                    <span className="truncate text-xs text-muted">
                      {s.meaning} · {s.count} ayat
                    </span>
                  </span>
                  <span dir="rtl" lang="ar" className="font-arabic text-lg text-ink">
                    {s.arabic}
                  </span>
                </Link>
              </li>
            ))}
            {surahs.length === 0 && <li className="py-4 text-sm text-muted">No surah matches “{query}”.</li>}
          </ul>
        </>
      )}
      <p className="mt-3 text-center text-xs text-[#6B7C80]">Text, translation and tafsir from the Quran Foundation API.</p>
    </main>
  );
}

function Num({ n, on }) {
  return (
    <span
      className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
        on ? "bg-teal text-white" : "bg-[#F4EFE7] text-teal"
      }`}
    >
      {n}
    </span>
  );
}
