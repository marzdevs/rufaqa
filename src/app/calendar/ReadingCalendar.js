"use client";

// A month of the circle's reading. Each day shows a dot for every companion who read,
// and tapping a day lists who read and how much. Names are listed A to Z: no rankings, no totals race.

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BottomNav from "../BottomNav";
import { getCurrentCircleId, loadCircle, loadReadingDays } from "@/lib/circle";
import { todayKey } from "@/lib/private";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const pad = (n) => String(n).padStart(2, "0");
const dayKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`; // m is 0-11

export default function ReadingCalendar() {
  const [circleId, setCircleId] = useState(undefined);
  const [today, setToday] = useState(null);
  const [month, setMonth] = useState(null); // { y, m }
  const [selected, setSelected] = useState(null);
  const [circle, setCircle] = useState(null); // { name, members }
  const [days, setDays] = useState(null);
  const [error, setError] = useState(null);

  // Dates and the current circle are only known in the browser.
  useEffect(() => {
    const t = todayKey();
    // Opened from a day on Circle home (/calendar?day=2026-12-08): start on that day.
    const asked = new URLSearchParams(window.location.search).get("day");
    const start = /^\d{4}-\d{2}-\d{2}$/.test(asked ?? "") && asked <= t ? asked : t;
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage and the local date are only readable after mount */
    setCircleId(getCurrentCircleId());
    setToday(t);
    setSelected(start);
    setMonth({ y: Number(start.slice(0, 4)), m: Number(start.slice(5, 7)) - 1 });
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!circleId) return;
    loadCircle(circleId)
      .then((d) => setCircle({ name: d.circle.name, members: d.members }))
      .catch((err) => setError(err.message));
  }, [circleId]);

  const refresh = useCallback(() => {
    if (!circleId || !month) return;
    const last = new Date(month.y, month.m + 1, 0).getDate();
    loadReadingDays(circleId, dayKey(month.y, month.m, 1), dayKey(month.y, month.m, last))
      .then(setDays)
      .catch((err) => setError(err.message));
  }, [circleId, month]);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 60_000);
    return () => clearInterval(timer);
  }, [refresh]);

  // day -> [{ member, ayat, first_key, last_key }], A to Z, only people still in the circle.
  const byDay = useMemo(() => {
    const out = {};
    if (!days || !circle) return out;
    const people = Object.fromEntries(circle.members.map((m) => [m.id, m]));
    for (const row of days) {
      const member = people[row.user_id];
      if (!member) continue;
      (out[row.day] ??= []).push({ ...row, member });
    }
    for (const list of Object.values(out)) list.sort((a, b) => a.member.name.localeCompare(b.member.name));
    return out;
  }, [days, circle]);

  if (circleId === null) {
    return (
      <p className="text-sm text-muted">
        Join a circle first. <Link href="/" className="font-bold text-teal">Go to start</Link>
      </p>
    );
  }

  const isThisMonth = month && today && dayKey(month.y, month.m, 1).slice(0, 7) === today.slice(0, 7);
  const daysRead = Object.keys(byDay).length;

  function step(delta) {
    const d = new Date(month.y, month.m + delta, 1);
    setMonth({ y: d.getFullYear(), m: d.getMonth() });
    setSelected(null);
  }

  return (
    <main className="flex flex-col pb-24">
      <BottomNav active="/" />
      <Link
        href="/"
        aria-label="Back to circle"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-teal"
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </Link>
      <div className="mt-3 flex flex-col gap-0.5">
        <span className="text-[13px] text-muted">{circle ? circle.name : " "}</span>
        <h1 className="font-serif text-[31px] leading-tight">Reading calendar</h1>
      </div>

      {error && <p className="mt-3 text-sm text-coral">{error}</p>}

      <section className="mt-4 rounded-[20px] border border-line bg-card p-3.5">
        <div className="flex items-center justify-between">
          <button onClick={() => step(-1)} aria-label="Previous month" className="tap flex h-10 w-10 items-center justify-center rounded-xl text-teal" disabled={!month}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <span className="font-serif text-lg">
            {month ? new Date(month.y, month.m, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" }) : " "}
          </span>
          <button
            onClick={() => step(1)}
            aria-label="Next month"
            disabled={!month || isThisMonth}
            className="tap flex h-10 w-10 items-center justify-center rounded-xl text-teal disabled:opacity-30"
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </div>

        <div className="mt-2 grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((w, i) => (
            <span key={i} aria-hidden="true" className="pb-1 text-[11px] font-semibold text-subtle">
              {w}
            </span>
          ))}
          {month && <MonthCells month={month} today={today} selected={selected} onSelect={setSelected} byDay={byDay} />}
        </div>
      </section>

      {month && (
        <p className="mt-2 text-center text-xs text-muted">
          {daysRead === 0
            ? "No reading logged this month yet."
            : `The circle read together on ${daysRead} ${daysRead === 1 ? "day" : "days"} this month.`}
        </p>
      )}

      {selected && <DayDetail day={selected} today={today} rows={byDay[selected] ?? []} loading={!days || !circle} />}
    </main>
  );
}

function MonthCells({ month, today, selected, onSelect, byDay }) {
  const firstWeekday = new Date(month.y, month.m, 1).getDay();
  const count = new Date(month.y, month.m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(<span key={`b${i}`} />);
  for (let d = 1; d <= count; d++) {
    const key = dayKey(month.y, month.m, d);
    const rows = byDay[key] ?? [];
    const future = today && key > today;
    const isSel = key === selected;
    cells.push(
      <button
        key={key}
        onClick={() => onSelect(key)}
        disabled={future}
        aria-pressed={isSel}
        aria-label={`${key}: ${rows.length ? rows.map((r) => r.member.name).join(", ") + " read" : "no reading"}`}
        className={`flex min-h-[52px] flex-col items-center gap-1 rounded-xl border pt-1.5 text-xs disabled:opacity-35 ${
          isSel ? "border-teal bg-tealsoft" : rows.length ? "border-transparent bg-goldsoft" : "border-transparent"
        }`}
      >
        <span className={`flex h-5 w-5 items-center justify-center rounded-full ${key === today ? "bg-teal font-bold text-white" : "text-ink"}`}>{d}</span>
        <span className="flex flex-wrap justify-center gap-[2px] px-0.5">
          {rows.slice(0, 4).map((r) => (
            <span key={r.user_id} className="h-[7px] w-[7px] rounded-full ring-1 ring-card" style={{ background: dotColor(r.member) }} />
          ))}
          {rows.length > 4 && <span className="text-[9px] leading-[7px] text-subtle">+</span>}
        </span>
      </button>
    );
  }
  return cells;
}

// Each companion's own color, in its strong shade so tiny dots stay readable.
const dotColor = (member) => member.dot ?? "var(--muted)";

function DayDetail({ day, today, rows, loading }) {
  const [y, m, d] = day.split("-").map(Number);
  const label =
    day === today ? "Today" : new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  return (
    <section className="mt-4 flex flex-col gap-2">
      <h2 className="font-serif text-[17px] font-semibold">{label}</h2>
      {loading ? (
        <div className="h-16 animate-pulse rounded-[18px] bg-chip" />
      ) : rows.length === 0 ? (
        <p className="rounded-[18px] border border-dashed border-line px-4 py-4 text-center text-sm text-muted">
          {day === today ? "Nobody has read yet today. Be the first to open the reader." : "No reading logged on this day."}
        </p>
      ) : (
        <ul className="flex flex-col rounded-[18px] border border-line bg-card px-3.5 py-1">
          {rows.map((r) => (
            <li key={r.user_id} className="flex min-h-[56px] items-center gap-3 border-b border-chip last:border-b-0">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold text-ink"
                style={{ background: r.member.color }}
              >
                {r.member.initial}
              </span>
              <span className="flex flex-grow flex-col gap-0.5">
                <span className="text-sm font-semibold">
                  {r.member.name}
                  {r.member.isMe && " (you)"}
                </span>
                <span className="text-xs text-muted">
                  {r.first_key === r.last_key ? r.first_key : `${r.first_key} to ${r.last_key}`}
                </span>
              </span>
              <span className="whitespace-nowrap rounded-full bg-goldsoft px-2 py-0.5 text-[11px] font-bold text-goldink">
                {r.ayat} {r.ayat === 1 ? "ayah" : "ayat"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
