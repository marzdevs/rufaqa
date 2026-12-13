"use client";

// The interactive part of the reader: which ayah you're on, the Meaning/Tafsir/Community tabs, next/previous.
// Works for a juz or a whole surah. Your spot = the last ayah you finished.
// Reading your circle's current juz saves your spot to the circle (friends see it on the track);
// anything else you read is saved only in this browser.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cheersFor, finishJuz, getCurrentCircleId, loadCircle, loadReflections, logReading, saveProgress, sendCheer } from "@/lib/circle";
import { FinishArt, KhatmWheel } from "../CardArt";
import ReflectionCard from "../ReflectionCard";
import ReflectPanel from "./ReflectPanel";
import RubMark from "../RubMark";
import { READ_DAYS, TAFSIR_SEEN, remember, todayKey, useStored } from "@/lib/private";
import { TAJWEED, rulesIn } from "@/lib/tajweed";
import { RECITATION } from "@/lib/recitation";
import { useT } from "@/lib/lang";

export const spotKey = (place) => `rufaqa:spot:${place}`; // place = "juz:29" or "surah:67"
const HEARTBEAT_MS = 2 * 60 * 1000; // keeps you "Reading now" for your circle while the reader is open

export default function Reader({ title, subtitle, arTitle, arSubtitle, place, juz = null, quarters = [], verses, surahNames, surahArabic = {} }) {
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState("meaning");
  const { t, ar } = useT();
  // Tajweed colors: off by default, remembered on this device.
  const [tajweed, setTajweed] = useStored("rufaqa:tajweed", false);
  const [showKey, setShowKey] = useState(false); // the color key stays folded until you ask for it
  const [tafsirs, setTafsirs] = useState({}); // verse key -> { name, covers, paragraphs } or { error }
  const [community, setCommunity] = useState({}); // verse key -> { total, posts } or { error } (QuranReflect)
  const [circleId, setCircleId] = useState(null);
  const [tracked, setTracked] = useState(false); // true = this is your circle's juz, so your spot is shared
  const [spot, setSpot] = useState(null); // last ayah finished, e.g. "67:3"
  const [readingWith, setReadingWith] = useState([]); // friends reading right now
  const [reflections, setReflections] = useState([]); // the circle's reflections, all ayat
  const [showReflections, setShowReflections] = useState(false);
  const [reflecting, setReflecting] = useState(false);
  const [notice, setNotice] = useState(null);
  const [finished, setFinished] = useState(null); // the juz you just finished: shows the Masha'Allah card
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
    const local = localStorage.getItem(spotKey(place));
    if (!id || !juz) return openAfter(local);
    loadCircle(id)
      .then(({ members }) => {
        const me = members.find((m) => m.isMe);
        if (me?.juz === juz) {
          setTracked(true);
          openAfter(me.verseKey ?? local);
        } else openAfter(local);
      })
      .catch(() => openAfter(local));
  }, [place, juz, verses]);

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
    if (!circleId || !spot || !tracked) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") saveProgress(circleId, spot, juz).catch(() => {});
    }, HEARTBEAT_MS);
    return () => clearInterval(timer);
  }, [circleId, spot, tracked, juz]);

  // When the current ayah appeared, to tell Quran.com roughly how long you spent reading it.
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = Date.now();
  }, [index]);

  const markRead = useCallback(
    (v) => {
      syncQuranCom(v.key, shownAt.current);
      setSpot(v.key);
      localStorage.setItem(spotKey(place), v.key);
      remember(READ_DAYS, todayKey()); // private history for your profile
      if (circleId && tracked) {
        saveProgress(circleId, v.key, juz).catch(() => {});
        logReading(circleId, v, todayKey()).catch(() => {}); // the circle's reading calendar
      }
    },
    [circleId, place, tracked, juz]
  );

  // Load the tafsir only when someone opens the Tafsir tab (passages are long).
  // In Arabic, the Meaning tab is Tafsir Muyassar (a short plain explanation) and the Tafsir tab is
  // Ibn Kathir in Arabic; in English, the Meaning tab is the translation and the Tafsir tab Ibn Kathir (Abridged).
  const tafsirId = tab === "meaning" ? (ar ? 16 : null) : tab === "tafsir" ? (ar ? 14 : 169) : null;
  const tafsirSlot = tafsirId ? `${tafsirId}:${verse.key}` : null;
  useEffect(() => {
    if (!tafsirSlot || tafsirs[tafsirSlot]) return;
    fetch(`/api/tafsir?key=${verse.key}&id=${tafsirId}`)
      .then((r) => r.json())
      .then((data) => {
        setTafsirs((t) => ({ ...t, [tafsirSlot]: data }));
        if (data.covers && tab === "tafsir") remember(TAFSIR_SEEN, data.covers);
      })
      .catch(() => setTafsirs((t) => ({ ...t, [tafsirSlot]: { error: "Couldn't load the tafsir." } })));
  }, [tafsirSlot, tafsirId, tab, verse.key, tafsirs]);

  // QuranReflect reflections start loading in the background as soon as an ayah opens, so the
  // Community tab is usually ready before it's tapped. A slow answer gives up after 25 seconds
  // and shows Try again, instead of "Loading…" forever.
  const loadCommunity = useCallback((key) => {
    setCommunity((c) => ({ ...c, [key]: { loading: true } }));
    fetch(`/api/community?key=${key}`, { signal: AbortSignal.timeout(25000) })
      .then((r) => r.json())
      .then((data) => setCommunity((c) => ({ ...c, [key]: data })))
      .catch(() => setCommunity((c) => ({ ...c, [key]: { error: "QuranReflect didn't answer." } })));
  }, []);

  useEffect(() => {
    if (community[verse.key]) return;
    // A short pause, so flipping quickly through ayat doesn't start a request for each one.
    const wait = setTimeout(() => loadCommunity(verse.key), tab === "community" ? 0 : 600);
    return () => clearTimeout(wait);
  }, [tab, verse.key, community, loadCommunity]);

  function goTo(i) {
    setIndex(i);
    setShowReflections(false);
    setNotice(null);
    window.scrollTo({ top: 0 });
  }

  function next() {
    markRead(verse);
    goTo(index + 1);
  }

  async function finish() {
    syncQuranCom(verse.key, shownAt.current);
    setSpot(verse.key);
    localStorage.setItem(spotKey(place), verse.key);
    remember(READ_DAYS, todayKey());
    if (circleId && tracked) {
      await logReading(circleId, verse, todayKey()).catch(() => {});
      // Finished your circle's juz: record it, tell the circle, and move on to the next juz.
      await finishJuz(circleId, juz, verse.key).catch(() => {});
      setFinished({ juz, verse, surahName: surahNames[verse.key.split(":")[0]], surahAr: surahArabic[verse.key.split(":")[0]] });
      window.scrollTo({ top: 0 });
    } else router.push("/read");
  }

  // In Arabic, the surah's Arabic name from the Quran Foundation API (e.g. الملك).
  const surahName = (ar && surahArabic[verse.key.split(":")[0]]) || surahNames[verse.key.split(":")[0]];

  // Every ayah of this portion, grouped by surah, for the jump-to-ayah picker.
  const groups = [];
  verses.forEach((v, i) => {
    const surah = v.key.split(":")[0];
    if (groups.at(-1)?.surah !== surah) groups.push({ surah, items: [] });
    groups.at(-1).items.push({ v, i });
  });

  const tafsir = tafsirSlot ? tafsirs[tafsirSlot] : null;
  const here = reflections.filter((r) => r.verse_key === verse.key);

  if (finished) return <FinishCard {...finished} circleId={circleId} />;

  if (reflecting) {
    return (
      <main className="lg:mx-auto lg:w-full lg:max-w-[680px]">
        <ReflectPanel
          verse={verse}
          surahName={surahName}
          circleId={circleId}
          onCancel={() => setReflecting(false)}
          onDone={(visibility) => {
            setReflecting(false);
            setNotice(visibility === "circle" ? t("Shared with your circle.") : t("Saved to your private journal."));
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
    <main className="flex min-h-[calc(100dvh-48px)] flex-col lg:mx-auto lg:w-full lg:max-w-[680px]">
      <div className="flex items-center justify-between">
        <Link
          href={tracked ? "/" : "/read"}
          aria-label={tracked ? t("Back to circle") : t("Back to the Quran")}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-teal"
        >
          <Chevron />
        </Link>
        {readingWith.length > 0 && (
          <span className="flex items-center gap-1.5 rounded-full bg-tealsoft px-3 py-[7px] text-xs font-semibold text-teal">
            <span className="h-2 w-2 rounded-full bg-live" />
            {t(readingWith.length > 1 ? "{names} are reading with you" : "{names} is reading with you", { names: readingWith.map((m) => m.name).join(t(", ")) })}
          </span>
        )}
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <h1 className="font-serif text-[28px] leading-tight">{ar && arTitle ? arTitle : title}</h1>
          {subtitle && <span className="text-xs text-muted">{ar && arSubtitle ? arSubtitle : subtitle}</span>}
        </div>
        {/* Tap "3 of 431" to jump to any ayah: the phone's own picker, grouped by surah.
            Jumping only moves you; your spot changes when you tap Read · next ayah. */}
        <label className="tap relative flex min-h-11 flex-shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-tealline bg-card px-3 text-[13px] font-semibold text-teal">
          <span className="flex flex-col items-end leading-tight">
            <span>{t("Go to ayah")}</span>
            <span className="text-[11px] font-normal text-muted">{t("{n} of {total}", { n: index + 1, total })}</span>
          </span>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
          <select
            value={index}
            onChange={(e) => goTo(Number(e.target.value))}
            aria-label={t("Go to an ayah")}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            {groups.map((g) => (
              <optgroup key={g.surah} label={`${g.surah}. ${(ar && surahArabic[g.surah]) || surahNames[g.surah] || ""}`}>
                {g.items.map(({ v, i }) => (
                  <option key={v.key} value={i}>
                    {v.key}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      </div>

      <div
        role="progressbar"
        aria-label={t("How far you are")}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={index + 1}
        className="relative mt-3 h-1.5 rounded-full bg-chip"
      >
        <div className="h-full rounded-full bg-teal transition-[width] duration-300" style={{ width: `${((index + 1) / total) * 100}%` }} />
        {quarters.map((q) => (
          <RubMark
            key={q}
            size={12}
            className={`absolute -top-[3px] -translate-x-1/2 rtl:translate-x-1/2 ${index >= q ? "text-gold" : "text-faint"}`}
            style={{ insetInlineStart: `${(q / total) * 100}%` }}
          />
        ))}
      </div>

      <article key={verse.key} className="ayah-in mt-4 flex flex-col gap-3.5 overflow-hidden rounded-[22px] border border-line bg-card px-[18px] pb-5">
        <AyahBand surah={verse.key.split(":")[0]} name={surahName} verseKey={verse.key} t={t} />
        <div role="tablist" className="flex gap-1.5">
          {["meaning", "tafsir", "community"].map((name) => (
            <button
              key={name}
              role="tab"
              aria-selected={tab === name}
              onClick={() => setTab(name)}
              className={`min-h-[34px] rounded-full px-3.5 text-xs capitalize ${
                tab === name ? "bg-teal font-bold text-white" : "bg-chip font-semibold text-muted"
              }`}
            >
              {t(name)}
            </button>
          ))}
        </div>

        <div className="relative -mb-1 flex items-center justify-between gap-2 has-[.audio-status]:mb-5">
          <span className="text-xs text-muted">{t("Ayah {n}", { n: verse.number })}</span>
          <span className="flex items-center gap-2">
            <button
              onClick={() => setTajweed(!tajweed)}
              aria-pressed={tajweed}
              className={`flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold ${
                tajweed ? "border-teal bg-tealsoft text-teal" : "border-line bg-card text-muted"
              }`}
            >
              <TajweedDots />
              {t("Tajweed")}
            </button>
            {verse.audio && <AyahAudio src={verse.audio} verseKey={verse.key} t={t} />}
          </span>
        </div>
        {/* The ayah sits in a soft arch, like a mihrab, on warm mushaf paper. */}
        <div className="rounded-b-2xl rounded-t-[70px] border border-paperline bg-paper px-3 pb-2 pt-8">
        <p dir="rtl" lang="ar" className="font-arabic text-center text-[27px] leading-[1.9] lg:text-[34px]">
          {tajweed && verse.tajweed?.length
            ? verse.tajweed.map(([text, rule], i) =>
                rule && TAJWEED[rule] ? (
                  <span key={i} style={{ color: TAJWEED[rule].color }}>
                    {text}
                  </span>
                ) : (
                  text
                ),
              )
            : verse.arabic}
          <AyahMedal n={verse.number} name={t("Ayah {n}", { n: verse.number })} />
        </p>
        </div>

        {tajweed && (
          <TajweedKey
            shown={showKey}
            onToggle={() => setShowKey(!showKey)}
            rules={rulesIn(verse.tajweed)}
            t={t}
          />
        )}

        {tab === "meaning" && ar ? (
          <ArabicTafsir tafsir={tafsir} verseKey={verse.key} t={t} />
        ) : tab === "meaning" ? (
          <>
            <p className="text-[15px] leading-relaxed text-body">{verse.translation}</p>
            <span className="text-xs text-subtle">
              {verse.key} · {verse.translationName}
              {tajweed && " · Tajweed marks: Quran Foundation"}
            </span>
          </>
        ) : tab === "community" ? (
          <CommunityReflections data={community[verse.key]} verseKey={verse.key} t={t} onRetry={() => loadCommunity(verse.key)} onReflect={() => setReflecting(true)} />
        ) : ar ? (
          <ArabicTafsir tafsir={tafsir} verseKey={verse.key} t={t} />
        ) : !tafsir ? (
          <p className="text-sm text-muted">Loading tafsir…</p>
        ) : tafsir.error ? (
          <p className="text-sm text-coral">{tafsir.error}</p>
        ) : (
          <>
            {tafsir.covers !== verse.key && (
              <p className="text-xs font-semibold text-teal">This passage explains {tafsir.covers} together.</p>
            )}
            <div className="flex max-h-[45dvh] flex-col gap-3 overflow-y-auto pr-1 text-[14px] leading-relaxed text-body">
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
            <span className="text-xs text-subtle">
              Tafsir of {tafsir.covers} · {tafsir.name}
            </span>
          </>
        )}

        <div className="flex items-center justify-between gap-2.5 rounded-2xl bg-lapissoft py-1.5 ps-3 pe-1.5">
          {here.length > 0 ? (
            <button
              onClick={() => setShowReflections((v) => !v)}
              aria-expanded={showReflections}
              className="flex min-h-11 items-center gap-2 text-start"
            >
              <span className="flex">
                {here.slice(0, 3).map((r, i) => (
                  <span
                    key={r.id}
                    aria-hidden="true"
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-lapissoft text-[10px] font-bold ${i ? "-ml-1.5" : ""}`}
                    style={{ background: r.color }}
                  >
                    {r.initial}
                  </span>
                ))}
              </span>
              <span className="text-xs font-semibold text-lapisink underline-offset-2 hover:underline">
                {reflectedLabel(here, t)}
              </span>
            </button>
          ) : (
            <span className="text-xs font-semibold text-lapisink">
              {circleId ? t("Be the first to reflect here") : t("Reflect on this ayah")}
            </span>
          )}
          <button
            onClick={() => setReflecting(true)}
            className="min-h-11 flex-shrink-0 rounded-xl bg-lapis px-4 text-[13px] font-bold text-white"
          >
            {t("Reflect")}
          </button>
        </div>
      </article>

      {notice && <p role="status" className="mt-3 text-center text-xs font-semibold text-teal">{notice}</p>}

      {showReflections && here.length > 0 && (
        <section aria-label={t("Reflections on {key}", { key: verse.key })} className="mt-3 flex flex-col gap-2.5">
          {here.map((r) => (
            <ReflectionCard key={r.id} r={r} showVerse={false} onChange={refreshReflections} />
          ))}
        </section>
      )}

      {/* On a phone the buttons stay pinned to the bottom of the screen, so a long ayah or tafsir
          never pushes "Read · next ayah" out of reach. On a laptop they sit at the end as before. */}
      <div className="sticky bottom-0 z-20 -mx-5 mt-auto border-t border-line bg-sand px-5 pb-[max(10px,env(safe-area-inset-bottom))] pt-3 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:pt-6">
      <div className="grid grid-cols-[56px_minmax(0,1fr)] gap-2.5">
        <button
          aria-label={t("Previous ayah")}
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
          className="flex min-h-14 items-center justify-center rounded-xl border border-line bg-card text-teal disabled:opacity-40"
        >
          <Chevron />
        </button>
        {isLast ? (
          <button onClick={finish} className="min-h-14 rounded-xl bg-teal text-base font-bold text-white">
            {tracked ? t("Done · finish Juz {n}", { n: juz }) : t("Done")}
          </button>
        ) : (
          <button
            onClick={next}
            className="min-h-14 rounded-xl bg-teal text-base font-bold text-white"
          >
            {t("Read · next ayah")}
          </button>
        )}
      </div>
      <span className="mt-1.5 block text-center text-[11px] text-subtle lg:mt-2 lg:text-xs">
        {tracked ? t("Your spot updates for your circle as you go") : t("Your spot is saved on this device as you go")}
      </span>
      </div>
    </main>
  );
}

// Listen to this ayah. The card remounts for each ayah, so moving on stops the recitation.
// Arabic tafsir (Muyassar or Ibn Kathir), shown right to left in the app's Arabic font, so it reads as
// explanation, set apart from the Quran text above it. Its name comes with it as the citation.
const ARABIC_TAFSIR_NAMES = { 16: "التفسير الميسر", 14: "تفسير ابن كثير" };

function ArabicTafsir({ tafsir, verseKey, t }) {
  if (!tafsir) return <p className="text-sm text-muted">{t("Loading tafsir…")}</p>;
  if (tafsir.error) return <p className="text-sm text-coral">{t(tafsir.error)}</p>;
  const name = ARABIC_TAFSIR_NAMES[tafsir.id] ?? tafsir.name;
  return (
    <div dir="rtl" lang="ar" className="flex flex-col gap-3">
      {tafsir.covers !== verseKey && (
        <p className="text-xs font-semibold text-teal">{t("This passage explains {covers} together.", { covers: tafsir.covers })}</p>
      )}
      <div className="flex max-h-[45dvh] flex-col gap-3 overflow-y-auto pl-1 text-[16px] leading-[2] text-body">
        {tafsir.paragraphs.map((b, i) =>
          b.heading ? (
            <h3 key={i} className="pt-1 font-serif text-[17px] leading-snug text-ink">{b.text}</h3>
          ) : (
            <p key={i}>{b.text}</p>
          )
        )}
      </div>
      <span className="text-xs text-subtle">
        {tafsir.covers !== verseKey ? t("Tafsir of {covers}", { covers: tafsir.covers }) : verseKey} · {name}
      </span>
    </div>
  );
}

function AyahAudio({ src, verseKey, t }) {
  const audio = useRef(null);
  const [state, setState] = useState("idle"); // idle | loading | playing | error
  const [time, setTime] = useState({ at: 0, length: 0 });

  useEffect(() => {
    const el = audio.current;
    return () => el?.pause();
  }, []);

  function toggle() {
    const el = audio.current;
    if (!el) return;
    if (state === "playing" || state === "loading") {
      el.pause();
      return;
    }
    if (state === "error") el.load(); // try the file again from the start
    setState("loading");
    el.play().catch(() => setState("error"));
  }

  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const busy = state === "playing" || state === "loading";

  return (
    <span className="flex items-center gap-2">
      <button
        onClick={toggle}
        aria-label={
          state === "playing"
            ? t("Pause the recitation of {key}", { key: verseKey })
            : state === "error"
              ? t("Try playing {key} again", { key: verseKey })
              : t("Listen to {key}, recited by {name}", { key: verseKey, name: RECITATION.name })
        }
        className={`tap flex h-10 w-10 items-center justify-center rounded-full border ${
          state === "playing" ? "border-teal bg-teal text-white" : state === "error" ? "border-coral bg-card text-coral" : "border-tealline bg-tealsoft text-teal"
        }`}
      >
        {state === "playing" ? (
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        ) : state === "loading" ? (
          <span aria-hidden="true" className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : state === "error" ? (
          <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 11a8 8 0 1 0-2.3 5.7" />
            <path d="M20 4v7h-7" />
          </svg>
        ) : (
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
          </svg>
        )}
      </button>
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlaying={() => setState("playing")}
        onWaiting={() => setState((s) => (s === "playing" ? "loading" : s))}
        onPause={() => setState((s) => (s === "error" ? s : "idle"))}
        onEnded={() => {
          setState("idle");
          setTime((x) => ({ ...x, at: 0 }));
        }}
        onError={() => setState("error")}
        onLoadedMetadata={(e) => setTime({ at: 0, length: e.currentTarget.duration || 0 })}
        onTimeUpdate={(e) => setTime({ at: e.currentTarget.currentTime, length: e.currentTarget.duration || 0 })}
      />
      {/* Shown under the ayah header while it plays: the reciter, a running clock and a thin line,
          so "playing but I hear nothing" is easy to tell from "not playing". */}
      {(busy || state === "error") && (
        <span role="status" className="audio-status absolute inset-x-0 top-full mt-1.5 flex flex-col gap-1">
          {state === "error" ? (
            <span className="text-end text-[11px] text-coral">{t("Couldn't play. Check your connection, then tap to try again.")}</span>
          ) : (
            <>
              <span className="flex justify-between gap-2 text-[11px] text-subtle">
                <span className="truncate">{state === "loading" ? t("Loading recitation…") : RECITATION.name}</span>
                {time.length > 0 && (
                  <bdi dir="ltr" className="tabular-nums">
                    {clock(time.at)} / {clock(time.length)}
                  </bdi>
                )}
              </span>
              <span className="h-1 overflow-hidden rounded-full bg-tealsoft">
                <span className="block h-full rounded-full bg-teal" style={{ width: `${time.length ? (time.at / time.length) * 100 : 0}%` }} />
              </span>
            </>
          )}
        </span>
      )}
    </span>
  );
}

// The rules used in this ayah, folded behind a small "Color key" toggle: each color and its rule name.
function TajweedKey({ shown, onToggle, rules, t }) {
  if (!rules.length) return <p className="-mt-2 text-[11px] text-subtle">{t("No tajweed rules marked in this ayah.")}</p>;
  return (
    <div className="-mt-2 flex flex-col gap-1.5">
      <button
        onClick={onToggle}
        aria-expanded={shown}
        className="flex min-h-[28px] items-center gap-1 self-start text-[11px] font-semibold text-muted"
      >
        {t(rules.length === 1 ? "Color key · 1 rule" : "Color key · {n} rules", { n: rules.length })}
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className={shown ? "rotate-180" : ""}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {shown && (
        <ul className="flex flex-wrap gap-1">
          {rules.map((r) => (
            <li
              key={r}
              className="flex min-h-[24px] items-center gap-1 rounded-md border border-line bg-sand px-1.5 text-[10px] font-semibold text-body"
            >
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: TAJWEED[r].color }} />
              {t(TAJWEED[r].name)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Three small dots in tajweed colors, for the switch.
function TajweedDots() {
  return (
    <span aria-hidden="true" className="flex gap-[3px]">
      {["#D2263D", "#1E9455", "#2E6FD8"].map((c) => (
        <span key={c} className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
      ))}
    </span>
  );
}

// The end-of-ayah medallion with the ayah number in Arabic-Indic digits, as printed in the mushaf.
// Arabic digits sit at different heights (٥ is small and low, ١ is tall), so we measure the number's
// actual shape once the font has loaded and place it so the shape itself is centered in the circle.
const MEDAL_SIZE = 15; // px inside the 36-unit circle

function AyahMedal({ n, name }) {
  const label = n.toLocaleString("ar-EG");
  const [pos, setPos] = useState({ x: 18, y: 23 }); // a good guess until we've measured

  useEffect(() => {
    let live = true;
    document.fonts.ready.then(() => {
      const font = getComputedStyle(document.body).getPropertyValue("--font-amiri-quran") || "serif";
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = `${MEDAL_SIZE}px ${font}`;
      ctx.textAlign = "center";
      const m = ctx.measureText(label);
      // Ink spans from (x - left) to (x + right) and from (y - ascent) to (y + descent): solve for a centered box.
      const x = 18 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
      const y = 18 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      if (live && Number.isFinite(x) && Number.isFinite(y)) setPos({ x, y });
    });
    return () => {
      live = false;
    };
  }, [label]);

  return (
    <svg role="img" aria-label={name ?? `Ayah ${n}`} viewBox="0 0 36 36" className="mx-1.5 inline-block h-9 w-9 align-middle">
      <g fill="none" className="stroke-gold" strokeWidth="1.3">
        <circle cx="18" cy="18" r="12.5" />
        <circle cx="18" cy="18" r="15.5" strokeDasharray="2 2.3" />
      </g>
      <text
        x={pos.x}
        y={pos.y}
        textAnchor="middle"
        fontSize={MEDAL_SIZE}
        className="fill-teal"
        style={{ fontFamily: "var(--font-amiri-quran), serif", direction: "ltr" }}
      >
        {label}
      </text>
    </svg>
  );
}

function Chevron() {
  return (
    <svg aria-hidden="true" className="flip-rtl" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function reflectedLabel(list, t) {
  const people = new Set(list.map((r) => r.name));
  const n = people.size;
  const mine = list.some((r) => r.isMe);
  if (n === 1 && mine) return t("You reflected here");
  return t(n === 1 ? "1 friend reflected here" : "{n} friends reflected here", { n });
}

// The Masha'Allah moment: you finished your circle's juz. Shows the juz's last ayah exactly as the
// Quran Foundation API gave it (Arabic, translation and citation), then lets you go on or share.
// The top of the ayah card: the surah and ayah over a small dune scene in lagoon blue (sun, two dunes,
// a palm), drawn for Rufaqa like the dune track on Circle home.
function AyahBand({ surah, name, verseKey, t }) {
  return (
    <div className="relative -mx-[18px] h-[104px] overflow-hidden bg-vote text-white">
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full rtl:-scale-x-100" viewBox="0 0 330 104" preserveAspectRatio="xMaxYMax slice">
        <circle cx="282" cy="30" r="12" fill="#FFE1A0" />
        <circle cx="262" cy="20" r="1.3" fill="#fff" />
        <circle cx="236" cy="40" r="1" fill="#fff" />
        <path d="M0 86 Q90 74 180 82 T330 76 V104 H0Z" fill="#F0CDA8" />
        <rect x="300" y="56" width="3" height="24" rx="1.5" fill="#4E7A69" />
        <path
          d="M301.5 58 q-10 -3 -15 4 q8 -3 15 -4z M301.5 58 q10 -4 16 3 q-8 -2 -16 -3z M301.5 58 q-4 -9 -12 -9 q7 3 12 9z M301.5 58 q4 -10 12 -8 q-7 2 -12 8z"
          fill="#3F6B5A"
        />
        <path d="M0 96 Q110 88 220 94 T330 92 V104 H0Z" fill="#E3AE82" />
      </svg>
      <div className="relative flex flex-col px-[18px] pt-3">
        <span className="text-[11px] text-votesub">{t("Surah {n}", { n: surah })}</span>
        <span className="font-serif text-xl leading-tight">
          {name} · {verseKey}
        </span>
      </div>
    </div>
  );
}

// Public reflections on this ayah from QuranReflect (Quran Foundation's reflection community).
// Personal thoughts by readers, clearly labelled as not tafsir, each with its author and a link to the original.
function CommunityReflections({ data, verseKey, t, onRetry, onReflect }) {
  const [open, setOpen] = useState(null);

  if (!data || data.loading) {
    return (
      <div role="status" aria-label={t("Loading reflections…")} className="flex flex-col gap-2.5">
        {[0, 1].map((i) => (
          <div key={i} className="flex animate-pulse flex-col gap-2 rounded-xl bg-sand px-3 py-3 motion-reduce:animate-none">
            <span className="h-2.5 w-1/3 rounded-full bg-chip" />
            <span className="h-2.5 w-11/12 rounded-full bg-chip" />
            <span className="h-2.5 w-3/4 rounded-full bg-chip" />
          </div>
        ))}
      </div>
    );
  }
  if (data.error) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2.5">
        <span className="text-sm text-muted">{t("QuranReflect didn't answer.")}</span>
        <button onClick={onRetry} className="tap min-h-11 flex-shrink-0 rounded-xl border border-tealline bg-tealsoft px-4 text-[13px] font-bold text-teal">
          {t("Try again")}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted">
        {t("Personal reflections by Quran.com readers on QuranReflect. They are not tafsir; for the meaning, see the Tafsir tab.")}
      </p>
      {data.posts.length === 0 ? (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-sand px-3 py-2.5">
          <span className="text-sm text-muted">{t("No one has shared a reflection on {key} on QuranReflect yet.", { key: verseKey })}</span>
          <button onClick={onReflect} className="tap min-h-11 flex-shrink-0 rounded-xl bg-lapis px-4 text-[13px] font-bold text-white">
            {t("Reflect")}
          </button>
        </div>
      ) : (
        <div className="flex max-h-[45dvh] flex-col gap-2.5 overflow-y-auto pe-1">
          {data.posts.map((p) => {
            const isOpen = open === p.id;
            return (
              <div key={p.id} className="flex flex-col gap-1.5 rounded-xl bg-sand px-3 py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[13px] font-semibold text-ink">{p.author}</span>
                  <span className="flex-shrink-0 text-[11px] text-subtle">{t("{n} likes", { n: p.likes })}</span>
                </div>
                <p dir="auto" className={`whitespace-pre-line text-[14px] leading-relaxed text-body ${isOpen ? "" : "line-clamp-5"}`}>{p.body}</p>
                {p.alsoAbout.length > 0 && <span className="text-[11px] text-subtle">{t("Also about {keys}", { keys: p.alsoAbout.join(", ") })}</span>}
                <div className="flex items-center justify-between gap-2">
                  <button onClick={() => setOpen(isOpen ? null : p.id)} aria-expanded={isOpen} className="tap min-h-9 text-xs font-bold text-teal">
                    {isOpen ? t("Show less") : t("Read more")}
                  </button>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="tap min-h-9 content-center text-xs font-semibold text-muted underline">
                    {t("Open on QuranReflect")}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <span className="text-xs text-subtle">
        {data.total > data.posts.length ? t("Most liked of {n} reflections on {key}", { n: data.total, key: verseKey }) : t("Reflections on {key}", { key: verseKey })} · QuranReflect, Quran Foundation
      </span>
    </div>
  );
}

function FinishCard({ juz, verse, surahName: surahEn, surahAr, circleId }) {
  const [circle, setCircle] = useState(null); // fresh circle data, after this finish was saved
  const [reflecting, setReflecting] = useState(false);
  const [note, setNote] = useState(null);
  const [sharing, setSharing] = useState(false);
  const [cheered, setCheered] = useState({}); // friend id -> "sent" | "already"
  const { t, ar } = useT();
  const surahName = (ar && surahAr) || surahEn;
  const last = juz === 30;

  useEffect(() => {
    loadCircle(circleId).then(setCircle).catch(() => {});
  }, [circleId]);

  const juzRead = circle?.juzRead ?? 0;
  const toward = juzRead ? juzRead % 30 || 30 : 0;
  const behind = (circle?.members ?? []).filter((m) => !m.isMe && (m.juz < juz || (m.juz === juz && m.done < m.total)));

  // Two ways to share: with the circle's invite link (friends can join and read along),
  // or just the news, with no link.
  async function share(withInvite) {
    const news = last
      ? t("I finished the last juz of the Quran with my circle on Rufaqa.")
      : t("I finished Juz {n} of the Quran with my circle on Rufaqa.", { n: juz });
    const text = withInvite ? `${news} ${t("Read along with us:")}` : news;
    const url = withInvite && circle ? `${window.location.origin}/?join=${circle.circle.invite_code}` : undefined;
    try {
      if (navigator.share) await navigator.share(url ? { title: "Rufaqa", text, url } : { title: "Rufaqa", text });
      else {
        await navigator.clipboard.writeText(url ? `${text} ${url}` : text);
        setNote(t("Copied. Paste it anywhere to share."));
      }
      setSharing(false);
    } catch {
      // Closing the share sheet is fine: nothing to do.
    }
  }

  async function cheer(m) {
    const kind = cheersFor(m).find((c) => c.kind === "keep" || c.kind === "start").kind;
    try {
      await sendCheer(circleId, m.id, kind, todayKey());
      setCheered((c) => ({ ...c, [m.id]: "sent" }));
    } catch {
      setCheered((c) => ({ ...c, [m.id]: "already" })); // one cheer of each kind per friend per day
    }
  }

  if (reflecting) {
    return (
      <main className="lg:mx-auto lg:w-full lg:max-w-[680px]">
        <ReflectPanel
          verse={verse}
          surahName={surahName}
          circleId={circleId}
          onCancel={() => setReflecting(false)}
          onDone={(visibility) => {
            setReflecting(false);
            setNote(visibility === "circle" ? t("Shared with your circle.") : t("Saved to your private journal."));
          }}
        />
      </main>
    );
  }

  return (
    <main className="flex flex-col gap-3 py-2 lg:mx-auto lg:w-full lg:max-w-[680px]">
      {/* The moment: your part of the circle's khatm, just added (in white). */}
      <section className="relative overflow-hidden rounded-[22px] bg-khatm px-4 pb-14 pt-10 text-white">
        <FinishArt />
        <div className="relative flex items-center gap-3.5">
          <KhatmWheel filled={toward} fresh={juzRead ? toward - 1 : -1} size={96} of={t("of 30 juz")} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-xs text-khatmsub">{t("Masha'Allah")}</span>
            <h1 className="font-serif text-[23px] leading-tight">
              {last ? t("You finished Juz 30, the last juz") : t("You finished Juz {n}", { n: juz })}
            </h1>
            <span className="text-xs text-khatmsub">
              {circle ? t("Your circle has read {n} of 30 juz together", { n: juzRead }) : t("Your circle can see it on Circle home")}
            </span>
          </div>
        </div>
      </section>

      {/* The last ayah, exactly as the Quran Foundation API gave it, and a prompt to reflect on the juz. */}
      <section className="flex flex-col gap-2.5 rounded-[20px] border border-line bg-card p-4">
        <span className="text-xs text-subtle">{t("The last ayah you read")}</span>
        <div className="rounded-b-2xl rounded-t-[60px] border border-paperline bg-paper px-3 pb-2 pt-6">
          <p dir="rtl" lang="ar" className="font-arabic text-center text-[24px] leading-[1.9]">
            {verse.arabic}
          </p>
        </div>
        {!ar && <p className="text-[15px] leading-relaxed text-body">{verse.translation}</p>}
        <span className="text-xs text-subtle">
          {surahName} {verse.key}
          {!ar && ` · ${verse.translationName}`}
        </span>
        <div className="flex items-center justify-between gap-2.5 rounded-2xl bg-lapissoft py-1.5 ps-3 pe-1.5">
          <span className="text-xs font-semibold text-lapisink">{t("What stayed with you from this juz?")}</span>
          <button onClick={() => setReflecting(true)} className="min-h-11 flex-shrink-0 rounded-xl bg-lapis px-4 text-[13px] font-bold text-white">
            {t("Reflect")}
          </button>
        </div>
      </section>

      {/* Friends still reading: cheer them on before you go. */}
      {behind.length > 0 && (
        <section className="flex flex-col rounded-[20px] bg-everyone px-4 pb-2 pt-3.5 text-everyoneink">
          <span className="font-serif text-[16px]">{t("Still reading")}</span>
          <span className="text-xs text-everyonesub">{t("Send them a cheer before you go on")}</span>
          <ul className="mt-1 flex flex-col">
            {behind.slice(0, 4).map((m) => (
              <li key={m.id} className="flex min-h-12 items-center gap-2.5 border-b border-everyoneline last:border-b-0">
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border-2 border-white text-[11px] font-bold text-ink"
                  style={{ background: m.color }}
                >
                  {m.initial}
                </span>
                <span className="min-w-0 flex-grow truncate text-[13px]">
                  <span className="font-semibold">{m.name}</span>{" "}
                  <span className="text-everyonesub">
                    {m.juz < juz ? t("on Juz {n}", { n: m.juz }) : m.verseKey ? t("at {key}", { key: m.verseKey }) : t("not started")}
                  </span>
                </span>
                {cheered[m.id] ? (
                  <span className="text-[11px] font-semibold text-everyonesub">{cheered[m.id] === "sent" ? t("Cheer sent") : t("Sent today")}</span>
                ) : (
                  <button onClick={() => cheer(m)} className="tap min-h-7 rounded-full bg-cheers px-3 text-[11px] font-bold text-white">
                    {t("Cheer")}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-col gap-2.5">
        {last ? (
          <Link href="/" className="flex min-h-14 items-center justify-center rounded-xl bg-teal text-base font-bold text-white">
            {t("Back to your circle")}
          </Link>
        ) : (
          <Link
            href={`/read/juz/${juz + 1}`}
            className="flex min-h-14 items-center justify-center rounded-xl bg-teal text-base font-bold text-white"
          >
            {t("Continue to Juz {n}", { n: juz + 1 })}
          </Link>
        )}
        <div className={`grid gap-2.5 ${last ? "grid-cols-1" : "grid-cols-2"}`}>
          <button
            onClick={() => setSharing(!sharing)}
            aria-expanded={sharing}
            className="min-h-12 rounded-xl border border-line bg-card text-sm font-bold text-teal"
          >
            {t("Share")}
          </button>
          {!last && (
            <Link href="/" className="flex min-h-12 items-center justify-center rounded-xl border border-line bg-card text-sm font-bold text-teal">
              {t("Back to circle")}
            </Link>
          )}
        </div>
        {sharing && (
          <div className="flex flex-col gap-2 rounded-[18px] border border-line bg-card p-3">
            <button onClick={() => share(true)} disabled={!circle} className="flex min-h-12 flex-col items-start justify-center rounded-xl bg-tealsoft px-3.5 py-2 text-start disabled:opacity-60">
              <span className="text-sm font-bold text-teal">{t("Invite friends to read along")}</span>
              <span className="text-xs text-muted">{t("Includes your circle's join link")}{circle ? ` (${t("code {code}", { code: circle.circle.invite_code })})` : ""}</span>
            </button>
            <button onClick={() => share(false)} className="flex min-h-12 flex-col items-start justify-center rounded-xl bg-chip px-3.5 py-2 text-start">
              <span className="text-sm font-bold text-ink">{t("Just share the news")}</span>
              <span className="text-xs text-muted">{t("Only that you finished, no link to join")}</span>
            </button>
          </div>
        )}
        {note && <p role="status" className="text-center text-xs font-semibold text-teal">{note}</p>}
      </div>
    </main>
  );
}

// If you connected Quran.com (profile page), send this ayah there too: your Quran.com reading session and
// today's activity follow along. Fire and forget: reading in Rufaqa never waits for it or fails because of it.
function syncQuranCom(verseKey, since) {
  if (!document.cookie.split("; ").includes("qf_connected=1")) return;
  fetch("/api/quran-sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      verseKey,
      seconds: since ? (Date.now() - since) / 1000 : 1,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }),
    keepalive: true, // still sent if the page changes right after
  }).catch(() => {});
}
