"use client";

// The interactive part of the reader: which ayah you're on, the Meaning/Tafsir tabs, next/previous.
// Tonight your spot is saved in this browser (localStorage). Friday it moves to Supabase
// so your circle can see it on the reading track.

import { useEffect, useState } from "react";
import Link from "next/link";

const storageKey = (chapter) => `rufaqa:spot:${chapter}`;

export default function Reader({ surah, verses }) {
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState("meaning");
  const [tafsirs, setTafsirs] = useState({}); // verse key -> { name, covers, paragraphs } or { error }

  const verse = verses[index];
  const isLast = index === verses.length - 1;
  const total = verses.length;

  // On first load, jump back to where you stopped last time.
  useEffect(() => {
    const saved = localStorage.getItem(storageKey(surah.id));
    const i = verses.findIndex((v) => v.key === saved);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading localStorage is only possible after mount
    if (i > 0) setIndex(i);
  }, [surah.id, verses]);

  // Load the tafsir only when someone opens the Tafsir tab (passages are long).
  useEffect(() => {
    if (tab !== "tafsir" || tafsirs[verse.key]) return;
    fetch(`/api/tafsir?key=${verse.key}`)
      .then((r) => r.json())
      .then((data) => setTafsirs((t) => ({ ...t, [verse.key]: data })))
      .catch(() => setTafsirs((t) => ({ ...t, [verse.key]: { error: "Couldn't load the tafsir." } })));
  }, [tab, verse.key, tafsirs]);

  function goTo(i) {
    setIndex(i);
    localStorage.setItem(storageKey(surah.id), verses[i].key);
    window.scrollTo({ top: 0 });
  }

  const tafsir = tafsirs[verse.key];

  return (
    <main className="flex min-h-[calc(100dvh-48px)] flex-col">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          aria-label="Back to home"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-teal"
        >
          <Chevron />
        </Link>
      </div>

      <div className="mt-3.5 flex items-baseline justify-between">
        <h1 className="font-serif text-[28px]">{surah.name}</h1>
        <span className="text-[13px] text-muted">
          Ayah {verse.number} of {verses[total - 1].number}
        </span>
      </div>

      {/* Your progress through today's portion. Friday: friends' initials sit on this track. */}
      <div
        role="img"
        aria-label={`You are on ayah ${index + 1} of ${total} in today's portion`}
        className="mt-3 grid gap-[3px]"
        style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
      >
        {verses.map((v, i) => (
          <span
            key={v.key}
            className={`h-1.5 rounded-full ${i < index ? "bg-teal" : i === index ? "bg-gold" : "bg-[#EFE8DC]"}`}
          />
        ))}
      </div>

      <article className="mt-4 flex flex-col gap-3.5 rounded-3xl border border-line bg-white px-[18px] py-5 shadow-[0_6px_20px_rgba(16,52,61,0.06)]">
        <div role="tablist" className="flex gap-1.5 self-start rounded-full bg-[#F4EFE7] p-1">
          {["meaning", "tafsir"].map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`min-h-[34px] rounded-full px-3.5 text-xs capitalize ${
                tab === t ? "bg-white font-bold text-ink" : "font-semibold text-muted"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <p dir="rtl" lang="ar" className="font-arabic text-right text-[27px] leading-[1.9]">
          {verse.arabic}
        </p>

        {tab === "meaning" ? (
          <>
            <p className="text-[15px] leading-relaxed text-[#2E4B52]">{verse.translation}</p>
            <span className="text-xs text-[#6B7C80]">
              {verse.key} · {verse.translationName}
            </span>
          </>
        ) : !tafsir ? (
          <p className="text-sm text-muted">Loading tafsir…</p>
        ) : tafsir.error ? (
          <p className="text-sm text-coral">{tafsir.error}</p>
        ) : (
          <>
            {tafsir.covers !== verse.key && (
              <p className="text-xs font-semibold text-teal">This passage explains {tafsir.covers} together.</p>
            )}
            <div className="flex max-h-[45dvh] flex-col gap-3 overflow-y-auto pr-1 text-[14px] leading-relaxed text-[#2E4B52]">
              {tafsir.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <span className="text-xs text-[#6B7C80]">
              Tafsir of {tafsir.covers} · {tafsir.name}
            </span>
          </>
        )}
      </article>

      <div className="mt-auto grid grid-cols-[56px_minmax(0,1fr)] gap-2.5 pt-6">
        <button
          aria-label="Previous ayah"
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
          className="flex min-h-14 items-center justify-center rounded-full border border-line bg-white text-teal disabled:opacity-40"
        >
          <Chevron />
        </button>
        {isLast ? (
          <Link
            href="/"
            className="flex min-h-14 items-center justify-center rounded-full bg-teal text-base font-bold text-white"
          >
            Finished today&apos;s portion
          </Link>
        ) : (
          <button
            onClick={() => goTo(index + 1)}
            className="min-h-14 rounded-full bg-teal text-base font-bold text-white"
          >
            Read · next ayah
          </button>
        )}
      </div>
      <span className="mt-2 text-center text-xs text-[#6B7C80]">Your spot is saved as you go</span>
    </main>
  );
}

function Chevron() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}
