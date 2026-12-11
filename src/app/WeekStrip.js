"use client";

// "This week" on Circle home: the last 7 days, each with a dot in the color of every companion who read.
// Tap a day (or "Calendar") to open the full month with who read and how much. Dots only: no counts here.

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadReadingDays } from "@/lib/circle";
import { todayKey } from "@/lib/private";
import { WeekArt } from "./CardArt";
import { useT } from "@/lib/lang";

export default function WeekStrip({ circleId, members }) {
  const [week, setWeek] = useState(null); // [{ key, weekday, date }] oldest first
  const [byDay, setByDay] = useState(null);
  const { t, ar } = useT();

  // The last 7 days, worked out in the browser (local dates).
  useEffect(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return { key: todayKey(d), at: d.getTime(), date: d.getDate() };
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the local date is only known after mount
    setWeek(days);
  }, []);

  useEffect(() => {
    if (!week) return;
    const load = () =>
      loadReadingDays(circleId, week[0].key, week[6].key)
        .then((rows) => {
          const out = {};
          for (const r of rows) (out[r.day] ??= []).push(r.user_id);
          setByDay(out);
        })
        .catch(() => setByDay({}));
    load();
    const timer = setInterval(load, 60_000);
    return () => clearInterval(timer);
  }, [circleId, week]);

  const people = Object.fromEntries(members.map((m) => [m.id, m]));
  const today = week?.[6].key;
  // Short day names in the chosen language ("Fri" or "الجمعة").
  const weekday = (d) => (d.at ? new Date(d.at).toLocaleDateString(ar ? "ar" : undefined, { weekday: "short" }) : undefined);

  return (
    <section className="relative mt-3 overflow-hidden rounded-[20px] bg-week px-3 pb-6 pt-3 text-white">
      <WeekArt />
      <div className="relative flex items-center justify-between px-1">
        <span className="font-serif text-[17px]">{t("This week")}</span>
        <Link href="/calendar" className="tap flex min-h-8 items-center gap-0.5 text-xs font-semibold text-weeksub">
          {t("Calendar")}
          <svg aria-hidden="true" className="flip-rtl" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
        </Link>
      </div>
      <div className="relative mt-1.5 grid grid-cols-7 gap-1">
        {(week ?? Array.from({ length: 7 }, (_, i) => ({ key: i }))).map((d) => {
          const readers = (byDay?.[d.key] ?? []).map((id) => people[id]).filter(Boolean);
          const isToday = d.key === today;
          return (
            <Link
              key={d.key}
              href={week ? `/calendar?day=${d.key}` : "/calendar"}
              aria-label={week ? `${weekday(d)} ${d.date}: ${readers.length ? t("{names} read", { names: readers.map((m) => m.name).join(t(", ")) }) : t("no reading")}` : t("Loading")}
              className="flex min-h-[72px] flex-col items-center gap-1.5 rounded-xl pt-1"
            >
              <span className="text-[11px] text-weeksub">{weekday(d) ?? " "}</span>
              {/* Today in moon gold; a day someone read gets a lighter night-blue circle. */}
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs ${
                  isToday ? "bg-moon font-bold text-week" : readers.length ? "bg-white/15 text-white" : "border border-white/20 text-weeksub"
                }`}
              >
                {d.date ?? ""}
              </span>
              <span className="flex max-w-full flex-wrap justify-center gap-[2px] px-0.5">
                {readers.slice(0, 6).map((m) => (
                  <span key={m.id} className="h-[7px] w-[7px] rounded-full" style={{ background: m.dot }} />
                ))}
              </span>
            </Link>
          );
        })}
      </div>
      <p className="relative mt-1 px-1 text-[11px] text-weeksub">{t("Each dot is a companion who read that day.")}</p>
    </section>
  );
}
