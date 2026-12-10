"use client";

// The interactive part of the reader: which ayah you're on, the Meaning/Tafsir tabs, next/previous.
// Your spot = the last ayah you finished. It's saved to your circle (Supabase) so friends see it
// on the reading track, and in this browser as a backup.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCurrentCircleId, loadCircle, loadReflections, saveProgress } from "@/lib/circle";
import ReflectionCard from "../ReflectionCard";
import ReflectPanel from "./ReflectPanel";
import { READ_DAYS, TAFSIR_SEEN, remember, todayKey } from "@/lib/private";

const storageKey = (chapter) => `rufaqa:spot:${chapter}`;
const HEARTBEAT_MS = 2 * 60 * 1000; // keeps you "Reading now" for your circle while the reader is open

export default function Reader({ surah, verses }) {
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState("meaning");
  const [tafsirs, setTafsirs] = useState({}); // verse key -> { name, covers, paragraphs } or { error }
  const [circleId, setCircleId] = useState(null);
  const [spot, setSpot] = useState(null); // last ayah finished, e.g. "67:3"
  const [readingWith, setReadingWith] = useState([]); // friends reading right now
  const [reflections, setReflections] = useState([]); // the circle's reflections, all ayat
  const [showReflections, setShowReflections] = useState(false);
  const [reflecting, setReflecting] = useState(false);
  const [notice, setNotice] = useState(null);
  const router = useRouter();

  const verse = verses[index];
  const isLast = index === verses.length - 1;
  const total = verses.length;

  // Open at the ayah after your spot: from your circle if you're in one, else from this browser.
  useEffect(() => {
    const openAfter = (key) => {
      const i = verses.findIndex((v) => v.key === key);
      if (i >= 0) {
        setSpot(key);
        setIndex(Math.min(i + 1, verses.length - 1));
      }
    };
    const id = getCurrentCircleId();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setCircleId(id);
    const local = localStorage.getItem(storageKey(surah.id));
    if (!id) return openAfter(local);
    loadCircle(id)
      .then(({ members }) => openAfter(members.find((m) => m.isMe)?.verseKey ?? local))
      .catch(() => openAfter(local));
  }, [surah.id, verses]);

  // Every 20 seconds: who else is reading right now?
  useEffect(() => {
    if (!circleId) return;
    const check = () =>
      loadCircle(circleId)
        .then(({ members }) => setReadingWith(members.filter((m) => !m.isMe && m.status === "Reading now")))
        .catch(() => {});
    check();
    const timer = setInterval(check, 20_000);
    return () => clearInterval(timer);
  }, [circleId]);

  // The circle's reflections, so each ayah can show the ones pinned to it.
  const refreshReflections = useCallback(() => {
    if (circleId) loadReflections(circleId).then(setReflections).catch(() => {});
  }, [circleId]);
  useEffect(refreshReflections, [refreshReflections]);

  // Heartbeat: while the reader is open and visible, refresh your spot so you show as "Reading now".
  useEffect(() => {
    if (!circleId || !spot) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") saveProgress(circleId, spot).catch(() => {});
    }, HEARTBEAT_MS);
    return () => clearInterval(timer);
  }, [circleId, spot]);

  const markRead = useCallback(
    (key) => {
      setSpot(key);
      localStorage.setItem(storageKey(surah.id), key);
      remember(READ_DAYS, todayKey()); // private history for your profile
      if (circleId) saveProgress(circleId, key).catch(() => {});
    },
    [circleId, surah.id]
  );

  // Load the tafsir only when someone opens the Tafsir tab (passages are long).
  useEffect(() => {
    if (tab !== "tafsir" || tafsirs[verse.key]) return;
    fetch(`/api/tafsir?key=${verse.key}`)
      .then((r) => r.json())
      .then((data) => {
        setTafsirs((t) => ({ ...t, [verse.key]: data }));
        if (data.covers) remember(TAFSIR_SEEN, data.covers);
      })
      .catch(() => setTafsirs((t) => ({ ...t, [verse.key]: { error: "Couldn't load the tafsir." } })));
  }, [tab, verse.key, tafsirs]);

  function goTo(i) {
    setIndex(i);
    setShowReflections(false);
    setNotice(null);
    window.scrollTo({ top: 0 });
  }

  function next() {
    markRead(verse.key);
    goTo(index + 1);
  }

  async function finish() {
    setSpot(verse.key);
    localStorage.setItem(storageKey(surah.id), verse.key);
    remember(READ_DAYS, todayKey());
    if (circleId) await saveProgress(circleId, verse.key).catch(() => {});
    router.push("/");
  }

  const tafsir = tafsirs[verse.key];
  const here = reflections.filter((r) => r.verse_key === verse.key);

  if (reflecting) {
    return (
      <main>
        <ReflectPanel
          verse={verse}
          surahName={surah.name}
          circleId={circleId}
          onCancel={() => setReflecting(false)}
          onDone={(visibility) => {
            setReflecting(false);
            setNotice(visibility === "circle" ? "Shared with your circle." : "Saved to your private journal.");
            if (visibility === "circle") {
              refreshReflections();
              setShowReflections(true);
            }
          }}
        />
      </main>
    );
  }

  return (
    <main className="flex min-h-[calc(100dvh-48px)] flex-col">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          aria-label="Back to circle"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-teal"
        >
          <Chevron />
        </Link>
        {readingWith.length > 0 && (
          <span className="flex items-center gap-1.5 rounded-full bg-[#E3F0EE] px-3 py-[7px] text-xs font-semibold text-teal">
            <span className="h-2 w-2 rounded-full bg-[#2FAF7A]" />
            {readingWith.map((m) => m.name).join(", ")} {readingWith.length > 1 ? "are" : "is"} reading with you
          </span>
        )}
      </div>

      <div className="mt-3.5 flex items-baseline justify-between">
        <div className="flex flex-col">
          <h1 className="font-serif text-[28px] leading-tight">{surah.name}</h1>
          {surah.meaning && <span className="text-xs text-muted">{surah.meaning}</span>}
        </div>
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

      <article key={verse.key} className="ayah-in mt-4 flex flex-col gap-3.5 rounded-3xl border border-line bg-white px-[18px] py-5 shadow-[0_6px_20px_rgba(16,52,61,0.06)]">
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
              {tafsir.paragraphs.map((b, i) =>
                b.heading ? (
                  <h3 key={i} className="pt-1 font-serif text-[17px] leading-snug text-ink">{b.text}</h3>
                ) : b.arabic ? (
                  <p key={i} dir="rtl" lang="ar" className="font-arabic text-right text-lg leading-[1.9] text-ink">{b.text}</p>
                ) : (
                  <p key={i}>{b.text}</p>
                )
              )}
            </div>
            <span className="text-xs text-[#6B7C80]">
              Tafsir of {tafsir.covers} · {tafsir.name}
            </span>
          </>
        )}

        <div className="flex items-center justify-between gap-2.5 border-t border-[#F0EAE0] pt-3">
          {here.length > 0 ? (
            <button
              onClick={() => setShowReflections((v) => !v)}
              aria-expanded={showReflections}
              className="flex min-h-11 items-center gap-2 text-left"
            >
              <span className="flex">
                {here.slice(0, 3).map((r, i) => (
                  <span
                    key={r.id}
                    aria-hidden="true"
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold ${i ? "-ml-1.5" : ""}`}
                    style={{ background: r.color }}
                  >
                    {r.initial}
                  </span>
                ))}
              </span>
              <span className="text-xs text-muted underline-offset-2 hover:underline">
                {reflectedLabel(here)}
              </span>
            </button>
          ) : (
            <span className="text-xs text-[#6B7C80]">{circleId ? "No reflections here yet" : ""}</span>
          )}
          <button
            onClick={() => setReflecting(true)}
            className="min-h-11 flex-shrink-0 rounded-full bg-coral px-4 text-[13px] font-bold text-white"
          >
            Reflect
          </button>
        </div>
      </article>

      {notice && <p role="status" className="mt-3 text-center text-xs font-semibold text-teal">{notice}</p>}

      {showReflections && here.length > 0 && (
        <section aria-label={`Reflections on ${verse.key}`} className="mt-3 flex flex-col gap-2.5">
          {here.map((r) => (
            <ReflectionCard key={r.id} r={r} showVerse={false} onChange={refreshReflections} />
          ))}
        </section>
      )}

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
          <button onClick={finish} className="min-h-14 rounded-full bg-teal text-base font-bold text-white">
            Done · finish today&apos;s portion
          </button>
        ) : (
          <button
            onClick={next}
            className="min-h-14 rounded-full bg-teal text-base font-bold text-white"
          >
            Read · next ayah
          </button>
        )}
      </div>
      <span className="mt-2 text-center text-xs text-[#6B7C80]">
        {circleId ? "Your spot updates for your circle as you go" : "Your spot is saved as you go"}
      </span>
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

function reflectedLabel(list) {
  const people = new Set(list.map((r) => r.name));
  const n = people.size;
  const mine = list.some((r) => r.isMe);
  if (n === 1 && mine) return "You reflected here";
  return `${n} ${n === 1 ? "friend" : "friends"} reflected here`;
}
