"use client";

// Iftar to suhoor: water, meal habits and a morning check-in. Habits only (no calories, no weight).
// Private: saved only in this browser.

import { useMemo } from "react";
import Link from "next/link";
import { savedDays, todayKey, useStored, useToday } from "@/lib/private";
import { DAY_PREFIX, GLASSES, MEALS, emptyDay } from "@/lib/day";
import WaterGlasses from "../WaterGlasses";
import BottomNav from "../BottomNav";
import PrivateNote from "../my-day/PrivateNote";
import { useT } from "@/lib/lang";

const FEELINGS = ["Tired", "Okay", "Energized"];

export default function Nourish() {
  const today = useToday();
  const [day, setDay, loaded] = useStored(today && DAY_PREFIX + today, emptyDay());
  const { t } = useT();
  const insight = useMemo(() => (loaded ? morningInsight(t) : null), [loaded, day.morning, t]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className="flex flex-col pb-24">
      <BottomNav active="/my-day" />
      <Link href="/my-day" className="mb-3 self-start text-[13px] font-semibold text-teal">
        <span className="flip-rtl inline-block">‹</span> {t("My day")}
      </Link>
      <div className="flex flex-col gap-0.5">
        <span className="text-[13px] text-muted">{t("Tonight · Maghrib to Fajr")}</span>
        <h1 className="font-serif text-[31px] leading-tight">{t("Iftar to suhoor")}</h1>
      </div>
      <PrivateNote>{t("Private. Feel good for tomorrow's fast.")}</PrivateNote>

      <section className="mt-3.5 flex flex-col gap-3 rounded-[18px] border border-line bg-card p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[15px] font-bold">{t("Water")}</span>
          <span className="text-[13px] text-muted">
            {t("{n} of {total} glasses", { n: day.water, total: GLASSES })}
          </span>
        </div>
        <WaterGlasses water={day.water} onChange={(water) => setDay({ ...day, water })} />
        <div className="flex items-center justify-between gap-2.5">
          <span className="text-xs text-muted">{t("Tap a glass to set the count")}</span>
          <button
            onClick={() => setDay({ ...day, water: Math.min(GLASSES, day.water + 1) })}
            disabled={day.water >= GLASSES}
            className="min-h-10 rounded-xl bg-[#2F7FA3] px-3.5 text-[13px] font-bold text-white disabled:opacity-50"
          >
            {t("Add a glass")}
          </button>
        </div>
      </section>

      <span className="mt-4 font-serif text-[17px] font-semibold text-ink">{t("Tonight's meals")}</span>
      <div className="mt-2 flex flex-col rounded-[18px] border border-line bg-card px-3.5 py-1">
        {MEALS.map((m) => (
          <label key={m.id} className="flex min-h-[50px] cursor-pointer items-center gap-3 border-b border-chip py-1.5 last:border-b-0">
            <input
              type="checkbox"
              checked={!!day.meals[m.id]}
              onChange={() => setDay({ ...day, meals: { ...day.meals, [m.id]: !day.meals[m.id] } })}
              className="m-0 h-5 w-5 accent-teal"
            />
            <span className="flex flex-col gap-px">
              <span className="text-sm font-semibold">{t(m.title)}</span>
              <span className="text-xs text-muted">{t(m.sub)}</span>
            </span>
          </label>
        ))}
      </div>

      <span className="mt-4 font-serif text-[17px] font-semibold text-ink">{t("This morning, how did you feel?")}</span>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {FEELINGS.map((f) => (
          <button
            key={f}
            onClick={() => setDay({ ...day, morning: day.morning === f ? null : f })}
            aria-pressed={day.morning === f}
            className={`min-h-[46px] rounded-[14px] text-sm ${
              day.morning === f ? "bg-teal font-bold text-white" : "border border-line bg-card font-semibold"
            }`}
          >
            {t(f)}
          </button>
        ))}
      </div>

      <div className="mt-3 rounded-2xl border border-[#CFE4EF] bg-[#EEF6FA] px-3.5 py-3 text-[13px] leading-snug text-[#24485A]">
        {insight ?? t("Check in for a few mornings and you'll see how suhoor and water relate to how you feel.")}
      </div>
    </main>
  );
}

// Looks at your last 7 recorded mornings: on how many were you energized after a night
// with suhoor and 6+ glasses of water? Only uses what you've recorded. Needs 3+ mornings.
function morningInsight(t) {
  const days = savedDays(DAY_PREFIX);
  const byDate = Object.fromEntries(days.map((d) => [d.date, d]));
  const mornings = days.filter((d) => d.morning).slice(0, 7);
  if (mornings.length < 3) return null;

  const nightBefore = (date) => {
    const d = new Date(date + "T12:00:00");
    d.setDate(d.getDate() - 1);
    return byDate[todayKey(d)];
  };
  const prepared = mornings.filter((m) => {
    const n = nightBefore(m.date);
    return n && n.meals?.suhoor && n.water >= 6;
  });
  const energized = mornings.filter((m) => m.morning === "Energized").length;
  if (prepared.length === 0) {
    return t("Your last {n} mornings: energized on {e}. Try suhoor and 6+ glasses tonight and see how tomorrow feels.", { n: mornings.length, e: energized });
  }
  const preparedEnergized = prepared.filter((m) => m.morning === "Energized").length;
  return t(
    prepared.length === 1
      ? "Your last {n} mornings: you felt energized on {e} of the 1 day you had suhoor and 6+ glasses of water the night before."
      : "Your last {n} mornings: you felt energized on {e} of the {p} days you had suhoor and 6+ glasses of water the night before.",
    { n: mornings.length, e: preparedEnergized, p: prepared.length }
  );
}
