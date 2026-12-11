"use client";

// My day: prayers, tahajjud, fasting, dhikr and your du'a list. Private: saved only in this browser, never shown to the circle.

import { useState } from "react";
import Link from "next/link";
import { useStored, useToday } from "@/lib/private";
import { useMyJuz } from "@/lib/useMyJuz";
import { DAY_PREFIX, DHIKR, DHIKR_GOAL, GLASSES, PRAYERS, emptyDay } from "@/lib/day";
import WaterGlasses from "../WaterGlasses";
import BottomNav from "../BottomNav";
import PrivateNote from "./PrivateNote";
import { FastingArt, PrayerArt, PrayerIcon, TahajjudArt } from "../CardArt";
import { useT } from "@/lib/lang";

export default function MyDay() {
  const today = useToday();
  const [day, setDay] = useStored(today && DAY_PREFIX + today, emptyDay());
  const [duas, setDuas] = useStored("rufaqa:duas", []);
  const [newDua, setNewDua] = useState("");
  const mine = useMyJuz();
  const { t, ar } = useT();

  const prayed = PRAYERS.filter((p) => day.prayers[p]).length;
  const togglePrayer = (p) => setDay({ ...day, prayers: { ...day.prayers, [p]: !day.prayers[p] } });
  const meals = Object.values(day.meals).filter(Boolean).length;

  function addDua(e) {
    e.preventDefault();
    if (!newDua.trim()) return;
    setDuas([...duas, { id: Date.now(), text: newDua.trim(), done: false }]);
    setNewDua("");
  }

  return (
    <main data-wide className="flex flex-col pb-24">
      <BottomNav active="/my-day" />
      {/* On a computer: prayers on the left; dhikr, water, du'a on the right. */}
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      <div className="flex flex-col">
      <div className="flex flex-col gap-0.5">
        <span className="text-[13px] text-muted">
          {today ? new Date(today + "T12:00:00").toLocaleDateString(ar ? "ar" : undefined, { weekday: "long", month: "long", day: "numeric" }) : "\u00a0"}
        </span>
        <h1 className="font-serif text-[31px] leading-tight">{t("My day")}</h1>
      </div>
      <PrivateNote>{t("Private. Only you see this page, on this device.")}</PrivateNote>

      <ReadingCard mine={mine} t={t} ar={ar} />

      {/* Prayers: a deep green card with a mosque scene; each prayer a small arch tile with its own sky. */}
      <section aria-label={t("Prayers")} className="relative mt-4 overflow-hidden rounded-[20px] bg-here px-3.5 pb-3.5 pt-3.5 text-white">
        <PrayerArt />
        <div className="relative flex flex-col">
          <h2 className="font-serif text-xl">{t("Prayers")}</h2>
          <span className="text-xs text-heresub">
            {prayed === 5 ? t("All five, alhamdulillah") : prayed === 0 ? t("Tap a prayer once you've prayed it") : t("{n} of 5 today", { n: prayed })}
          </span>
        </div>
        <div className="relative mt-[62px] grid grid-cols-5 gap-1.5">
          {PRAYERS.map((p) => {
            const on = !!day.prayers[p];
            return (
              <button
                key={p}
                onClick={() => togglePrayer(p)}
                aria-pressed={on}
                className={`flex min-h-[84px] flex-col items-center justify-center gap-1 rounded-b-[12px] rounded-t-[26px] text-[11px] font-semibold ${
                  on ? "bg-white text-here" : "bg-white/15 text-white"
                }`}
              >
                <span aria-hidden="true" className="relative h-[34px] w-[34px]">
                  <span className="block overflow-hidden rounded-[11px] shadow-[0_3px_6px_rgb(0_0_0/0.18)]">
                    <PrayerIcon prayer={p} />
                  </span>
                  {on && (
                    <span className="absolute -bottom-1 -end-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-here">
                      <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>
                    </span>
                  )}
                </span>
                {t(p)}
              </button>
            );
          })}
        </div>
      </section>

      {/* Tahajjud and fasting: two small scenes you tap to mark. */}
      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        <SceneToggle
          on={day.tahajjud}
          onChange={() => setDay({ ...day, tahajjud: !day.tahajjud })}
          title={t("Tahajjud")}
          sub={t("Last third of the night")}
          onText={t("Prayed")}
          tapText={t("Tap to mark")}
          color="bg-week"
          subColor="text-weeksub"
          art={<TahajjudArt />}
        />
        <SceneToggle
          on={!!day.fasting}
          onChange={() => setDay({ ...day, fasting: !day.fasting })}
          title={t("Fasting")}
          sub={t("Fajr to Maghrib")}
          onText={t("Fasting today")}
          tapText={t("Tap to mark")}
          color="bg-khatm"
          subColor="text-khatmsub"
          art={<FastingArt />}
        />
      </div>

      </div>
      <div className="flex flex-col lg:pt-[52px]">
      <Dhikr counts={day.dhikr ?? {}} onChange={(dhikr) => setDay({ ...day, dhikr })} t={t} />

      <Section title={t("Water")} aside={day.water >= GLASSES ? t("All 8 glasses") : t("{n} of {total} glasses", { n: day.water, total: GLASSES })}>
        <div className="flex flex-col gap-2 rounded-[18px] border border-[#D3E7F5] bg-[#EAF4FB] p-3.5">
          <WaterGlasses water={day.water} onChange={(water) => setDay({ ...day, water })} />
          <span className="text-xs text-[#24485A]">{t("Between iftar and suhoor. Tap a glass to fill it.")}</span>
        </div>
      </Section>

      <Section title={t("My du'a list")} aside={duas.length ? t("{n} of {total} made today", { n: duas.filter((d) => d.done).length, total: duas.length }) : null}>
        <div className="flex flex-col rounded-[18px] border border-lapisline bg-lapissoft px-3.5">
          {duas.map((d) => (
            <div key={d.id} className="flex min-h-[52px] items-center gap-3 border-b border-lapisline">
              <input
                type="checkbox"
                checked={d.done}
                onChange={() => setDuas(duas.map((x) => (x.id === d.id ? { ...x, done: !x.done } : x)))}
                aria-label={d.text}
                className="m-0 h-5 w-5 flex-shrink-0 accent-lapis"
              />
              <span dir="auto" className={`flex-grow text-sm ${d.done ? "text-muted line-through decoration-line" : ""}`}>{d.text}</span>
              <button
                onClick={() => setDuas(duas.filter((x) => x.id !== d.id))}
                aria-label={t("Remove: {text}", { text: d.text })}
                className="tap flex h-9 w-9 items-center justify-center text-subtle"
              >
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
          ))}
          <form onSubmit={addDua} className="flex min-h-[52px] items-center gap-2">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" className="stroke-lapisink" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
            <input
              value={newDua}
              onChange={(e) => setNewDua(e.target.value)}
              maxLength={120}
              placeholder={duas.length ? t("Add another du'a") : t("Add a du'a to remember")}
              aria-label={t("New du'a")}
              className="min-h-10 flex-grow bg-transparent text-sm outline-none placeholder:text-lapisink/50"
            />
            {newDua.trim() && <button className="tap min-h-9 rounded-xl bg-lapis px-4 text-sm font-bold text-white">{t("Add")}</button>}
          </form>
        </div>
      </Section>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <Link href="/iftar-to-suhoor" className="flex min-h-[96px] flex-col justify-between rounded-[18px] border border-[#CFE4EF] bg-[#EEF6FA] p-3.5 text-[#24485A]">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
          </svg>
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-bold">{t("Iftar to suhoor")}</span>
            <span className="text-xs">{t("{n} of 4 meal habits", { n: meals })}</span>
          </span>
        </Link>
        <Link href="/stats" className="flex min-h-[96px] flex-col justify-between rounded-[18px] bg-points p-3.5 text-white">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="4" width="6" height="6" rx="1.5" /><rect x="14" y="4" width="6" height="6" rx="1.5" /><rect x="4" y="14" width="6" height="6" rx="1.5" /><rect x="14" y="14" width="6" height="6" rx="1.5" />
          </svg>
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-bold">{t("Your stats")}</span>
            <span className="text-xs text-pointssub">{t("Day by day, week by week")}</span>
          </span>
        </Link>
      </div>
      </div>
      </div>
    </main>
  );
}

// A small deep card with a scene that works as a switch: tahajjud, fasting.
function SceneToggle({ on, onChange, title, sub, onText, tapText, color, subColor, art }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={onChange}
      className={`relative flex min-h-[132px] flex-col items-start overflow-hidden rounded-[20px] p-3.5 text-start text-white ${color}`}
    >
      {art}
      <span className="relative font-serif text-[17px] leading-tight">{title}</span>
      <span className={`relative max-w-[110px] text-xs ${subColor}`}>{sub}</span>
      <span
        className={`relative mt-auto flex min-h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold ${
          on ? "bg-white text-ink" : "border border-white/40 bg-white/10 text-white"
        }`}
      >
        {on && (
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>
        )}
        {on ? onText : tapText}
      </span>
    </button>
  );
}

// Dhikr counter: tap a phrase to count it, 33 each. A small buzz on each tap (where the phone supports it),
// a longer one at 33. Counts are saved per day with the rest of My day.
function Dhikr({ counts, onChange, t }) {
  const done = DHIKR.filter((d) => (counts[d.id] ?? 0) >= DHIKR_GOAL).length;
  const any = DHIKR.some((d) => counts[d.id]);

  function tap(id) {
    const n = (counts[id] ?? 0) + 1;
    navigator.vibrate?.(n === DHIKR_GOAL ? [30, 60, 30] : 8);
    onChange({ ...counts, [id]: n });
  }

  const RING = ["var(--here)", "var(--gold)", "var(--points)"]; // a color for each phrase
  return (
    <Section title={t("Dhikr")} aside={done === 3 ? t("All three, alhamdulillah") : t("{n} of 3 done", { n: done })}>
      <div className="grid grid-cols-3 gap-2">
        {DHIKR.map((d, i) => {
          const n = counts[d.id] ?? 0;
          const full = n >= DHIKR_GOAL;
          const pct = Math.min(1, n / DHIKR_GOAL);
          return (
            <button
              key={d.id}
              onClick={() => tap(d.id)}
              aria-label={t("{name}: {n} of {total}. Tap to count.", { name: t(d.name), n, total: DHIKR_GOAL })}
              className={`flex min-h-[132px] flex-col items-center justify-center gap-1.5 rounded-[18px] border px-1 py-3 ${
                full ? "border-goldline bg-goldsoft" : "border-line bg-card"
              } ${n > 0 && !full ? "shadow-[inset_0_-3px_0_var(--chip)]" : ""
              }`}
            >
              {/* A ring that fills toward 33. */}
              <span aria-hidden="true" className="relative flex h-14 w-14 items-center justify-center">
                <svg width="56" height="56" viewBox="0 0 56 56" className="absolute inset-0 -rotate-90">
                  <circle cx="28" cy="28" r="24" fill="none" stroke="var(--chip)" strokeWidth="4" />
                  <circle
                    cx="28"
                    cy="28"
                    r="24"
                    fill="none"
                    stroke={full ? "var(--gold)" : RING[i]}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={`${pct * 150.8} 150.8`}
                  />
                </svg>
                {full ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--goldink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                ) : (
                  <span className="text-lg font-bold text-ink">{n}</span>
                )}
              </span>
              <span dir="rtl" lang="ar" className="font-arabic text-[17px] leading-tight text-ink">{d.arabic}</span>
              <span className={`text-[11px] font-semibold ${full ? "text-goldink" : "text-muted"}`}>{full ? `${t(d.name)} · ${n}` : t(d.name)}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-subtle">{t("Tap a phrase each time you say it. 33 each.")}</span>
        {any && (
          <button onClick={() => onChange({})} className="tap min-h-9 px-1 text-xs font-semibold text-teal">
            {t("Start over")}
          </button>
        )}
      </div>
    </Section>
  );
}

function Section({ title, aside, children }) {
  return (
    <section className="mt-5 flex flex-col">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-serif text-xl">{title}</h2>
        {aside && <span className="text-xs text-muted">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

// Your Quran reading, so My day starts with it. Without a circle it opens the Quran list.
function ReadingCard({ mine, t, ar }) {
  const done = mine?.done ?? 0;
  const total = mine?.total ?? 1;
  return (
    <Link href={mine ? `/read/juz/${mine.juz}` : "/read"} className="mt-4 flex items-center gap-3.5 rounded-[18px] bg-teal p-4 text-white">
      <svg aria-hidden="true" width="44" height="44" viewBox="0 0 44 44" className="flex-shrink-0">
        <circle cx="22" cy="22" r="18" fill="none" className="stroke-teal2" strokeWidth="5" />
        <circle
          cx="22" cy="22" r="18" fill="none" className="stroke-gold" strokeWidth="5" strokeLinecap="round"
          strokeDasharray={`${(done / total) * 113.1} 113.1`} transform="rotate(-90 22 22)"
        />
      </svg>
      <span className="flex min-w-0 flex-grow flex-col gap-0.5">
        <span className="text-[15px] font-bold">
          {!mine ? t("Read the Quran") : done === 0 ? t("Start Juz {n}", { n: mine.juz }) : t("Continue Juz {n}", { n: mine.juz })}
        </span>
        <span className="truncate text-xs text-tealline">
          {mine ? `${ar ? mine.labelAr : mine.label} · ${t("{n} of {total} ayat", { n: done, total })}` : t("Any juz or surah, one ayah at a time")}
        </span>
      </span>
      <svg aria-hidden="true" className="flip-rtl" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
    </Link>
  );
}
