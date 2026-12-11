"use client";

// "This week" on Circle home: the last 7 days, each with a dot in the color of every companion who read.
// Tap a day (or "Calendar") to open the full month with who read and how much. Dots only: no counts here.

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadReadingDays } from "@/lib/circle";
import { todayKey } from "@/lib/private";

export default function WeekStrip({ circleId, members }) {
  const [week, setWeek] = useState(null); // [{ key, weekday, date }] oldest first
  const [byDay, setByDay] = useState(null);

  // The last 7 days, worked out in the browser (local dates).
  useEffect(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return { key: todayKey(d), weekday: d.toLocaleDateString(undefined, { weekday: "short" }), date: d.getDate() };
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

  return (
    <section className="mt-3 rounded-[18px] border border-line bg-card px-3 pb-2.5 pt-3">
      <div className="flex items-center justify-between px-1">
        <span className="font-serif text-[17px] text-ink">This week</span>
        <Link href="/calendar" className="tap flex min-h-8 items-center gap-0.5 text-xs font-semibold text-teal">
          Calendar
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
        </Link>
      </div>
      <div className="mt-1.5 grid grid-cols-7 gap-1">
        {(week ?? Array.from({ length: 7 }, (_, i) => ({ key: i }))).map((d) => {
          const readers = (byDay?.[d.key] ?? []).map((id) => people[id]).filter(Boolean);
          const isToday = d.key === today;
          return (
            <Link
              key={d.key}
              href={week ? `/calendar?day=${d.key}` : "/calendar"}
              aria-label={week ? `${d.weekday} ${d.date}: ${readers.length ? readers.map((m) => m.name).join(", ") + " read" : "no reading"}` : "Loading"}
              className="flex min-h-[72px] flex-col items-center gap-1.5 rounded-xl pt-1"
            >
              <span className="text-[11px] text-subtle">{d.weekday ?? " "}</span>
              {/* Today filled blue; a day someone read gets a soft apricot ring. */}
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs ${
                  isToday ? "bg-teal font-bold text-white" : readers.length ? "border-[1.5px] border-goldline text-ink" : "border border-line text-subtle"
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
      <p className="mt-1 px-1 text-[11px] text-subtle">Each dot is a companion who read that day.</p>
    </section>
  );
}
