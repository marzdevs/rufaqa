"use client";

// Your stats, private: one day, or one week (Sunday to Saturday), with arrows to go back in time.
// Quran reading comes from your own reading days in Supabase (only your rows); everything else
// (prayers, fasting, dhikr, water, meals, mornings) is read from this phone and never leaves it.
// Habits only: no calories, no weight.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BottomNav from "../BottomNav";
import PrivateNote from "../my-day/PrivateNote";
import { loadMyReading } from "@/lib/circle";
import { READ_DAYS, savedDays, useToday } from "@/lib/private";
import { DAY_PREFIX, DHIKR, DHIKR_GOAL, GLASSES, MEALS, PRAYERS } from "@/lib/day";

const LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

function addDays(key, n) {
  const d = new Date(key + "T12:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
const weekStart = (key) => addDays(key, -new Date(key + "T12:00:00").getDay());
const fmt = (key, opts) => new Date(key + "T12:00:00").toLocaleDateString(undefined, opts);
const dhikrTotal = (d) => Object.values(d?.dhikr ?? {}).reduce((a, b) => a + b, 0);
const dhikrDone = (d) => DHIKR.every((x) => (d?.dhikr?.[x.id] ?? 0) >= DHIKR_GOAL);
const prayedOn = (d) => PRAYERS.filter((p) => d?.prayers?.[p]).length;

export default function Stats() {
  const today = useToday();
  const [tab, setTab] = useState("week");
  const [anchor, setAnchor] = useState(null); // the day shown, or any day in the week shown
  const [local, setLocal] = useState(null); // { days: { date: day }, readDays: Set }
  const [reading, setReading] = useState(null); // your reading_days rows for the week
  const [error, setError] = useState(null);

  // The phone's private data is only readable after mount.
  useEffect(() => {
    if (!today) return;
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only readable after mount */
    setAnchor(today);
    setLocal({
      days: Object.fromEntries(savedDays(DAY_PREFIX).map(({ date, ...d }) => [date, d])),
      readDays: new Set(JSON.parse(localStorage.getItem(READ_DAYS) ?? "[]")),
    });
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [today]);

  const start = anchor && weekStart(anchor);
  const week = useMemo(() => (start ? Array.from({ length: 7 }, (_, i) => addDays(start, i)) : []), [start]);

  useEffect(() => {
    if (!start) return;
    let live = true;
    loadMyReading(start, addDays(start, 6))
      .then((rows) => live && setReading(rows))
      .catch((err) => {
        if (!live) return;
        setReading([]);
        setError(err.message);
      });
    return () => {
      live = false;
    };
  }, [start]);

  if (!today || !anchor || !local) return <p className="text-sm text-muted">Loading…</p>;

  // Ayat and ranges per day (one row per circle you read in).
  const ayatOn = (key) => (reading ?? []).filter((r) => r.day === key).reduce((n, r) => n + r.ayat, 0);
  const readOn = (key) => ayatOn(key) > 0 || local.readDays.has(key);
  const atLatest = tab === "day" ? anchor >= today : start >= weekStart(today);

  function step(delta) {
    setAnchor(addDays(anchor, tab === "day" ? delta : delta * 7));
  }
  function openDay(key) {
    setAnchor(key);
    setTab("day");
    window.scrollTo({ top: 0 });
  }

  return (
    <main data-wide className="flex flex-col pb-24">
      <BottomNav active="/my-day" />
      <Link
        href="/my-day"
        aria-label="Back to My day"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-teal"
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </Link>
      <h1 className="mt-3 font-serif text-[31px] leading-tight">Your stats</h1>
      <PrivateNote>Private. Only you see this page.</PrivateNote>

      <div role="tablist" aria-label="Period" className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-chip p-1 lg:max-w-[360px]">
        {[
          ["day", "Day"],
          ["week", "Week"],
        ].map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-10 rounded-lg text-sm font-bold ${tab === id ? "bg-teal text-white" : "text-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between lg:max-w-[360px]">
        <button onClick={() => step(-1)} aria-label={tab === "day" ? "Previous day" : "Previous week"} className="flex h-11 w-11 items-center justify-center rounded-xl text-teal">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <span className="font-serif text-lg">
          {tab === "day"
            ? anchor === today
              ? "Today"
              : fmt(anchor, { weekday: "long", month: "short", day: "numeric" })
            : start === weekStart(today)
              ? "This week"
              : `${fmt(start, { month: "short", day: "numeric" })} – ${fmt(addDays(start, 6), { month: "short", day: "numeric" })}`}
        </span>
        <button
          onClick={() => step(1)}
          disabled={atLatest}
          aria-label={tab === "day" ? "Next day" : "Next week"}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-teal disabled:opacity-30"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
        </button>
      </div>

      {error && <p className="mt-2 text-xs text-coral">Couldn&apos;t load your reading: {error}</p>}

      {tab === "week" ? (
        <WeekView week={week} lastWeek={week.map((k) => addDays(k, -7))} today={today} days={local.days} ayatOn={ayatOn} readOn={readOn} onDay={openDay} />
      ) : (
        <DayView day={local.days[anchor]} rows={(reading ?? []).filter((r) => r.day === anchor)} read={readOn(anchor)} />
      )}

      <p className="mt-4 text-center text-xs text-subtle">
        Prayers, fasting, dhikr and habits are saved on this phone only. Reading comes from your circles.
      </p>
    </main>
  );
}

// A colored tile for the top of the week: the number, and a nudge (compared with last week, or the best day).
function Tile({ color, sub, label, value, note }) {
  return (
    <div className={`flex flex-col rounded-[18px] p-3 text-white ${color}`}>
      <span className={`text-[11px] ${sub}`}>{label}</span>
      <span className="font-serif text-[22px] leading-tight">{value}</span>
      <span className={`text-[11px] ${sub}`}>{note}</span>
    </div>
  );
}

function compare(now, before, unit) {
  if (now === before) return before ? `Same as last week` : "A fresh start this week";
  return now > before ? `+${now - before}${unit ? ` ${unit}` : ""} vs last week` : `${before - now} fewer than last week`;
}

const DHIKR_COLORS = ["bg-here", "bg-gold", "bg-points"]; // SubhanAllah, Alhamdulillah, Allahu akbar

function WeekView({ week, lastWeek, today, days, ayatOn, readOn, onDay }) {
  const past = week.filter((k) => k <= today);
  const ayat = week.reduce((n, k) => n + ayatOn(k), 0);
  const daysRead = week.filter(readOn).length;
  const prayed = week.reduce((n, k) => n + prayedOn(days[k]), 0);
  const prayedBefore = lastWeek.reduce((n, k) => n + prayedOn(days[k]), 0);
  const tahajjud = week.filter((k) => days[k]?.tahajjud).length;
  const fasted = week.filter((k) => days[k]?.fasting).length;
  const fastedBefore = lastWeek.filter((k) => days[k]?.fasting).length;
  const dhikr = week.reduce((n, k) => n + dhikrTotal(days[k]), 0);
  const dhikrDays = week.filter((k) => dhikrDone(days[k])).length;
  const water = past.reduce((n, k) => n + (days[k]?.water ?? 0), 0);
  const meals = week.reduce((n, k) => n + Object.values(days[k]?.meals ?? {}).filter(Boolean).length, 0);
  const moods = ["Tired", "Okay", "Energized"].map((f) => [f, week.filter((k) => days[k]?.morning === f).length]).filter(([, n]) => n);
  const bars = { week, today, onDay };

  // Reading days in a row, ending today (or yesterday, if you haven't read yet today).
  let streak = 0;
  for (let k = readOn(today) ? today : addDays(today, -1); week.includes(k) && readOn(k); k = addDays(k, -1)) streak++;
  const bestDhikr = week.reduce((b, k) => (dhikrTotal(days[k]) > dhikrTotal(days[b]) ? k : b), week[0]);

  return (
    <div className="mt-3 flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Tile color="bg-khatm" sub="text-khatmsub" label="Quran" value={`${ayat} ayat`}
          note={streak > 1 ? `${streak} days in a row` : `Read on ${daysRead} of 7 days`} />
        <Tile color="bg-here" sub="text-heresub" label="Prayers" value={`${prayed} of ${past.length * 5}`} note={compare(prayed, prayedBefore, "")} />
        <Tile color="bg-week" sub="text-weeksub" label="Fasting" value={`${fasted} ${fasted === 1 ? "day" : "days"}`} note={compare(fasted, fastedBefore, "")} />
        <Tile color="bg-cheers" sub="text-cheerssub" label="Dhikr" value={dhikr.toLocaleString()}
          note={dhikr ? `Best day: ${fmt(bestDhikr, { weekday: "long" })}` : "Tap a phrase on My day"} />
      </div>

      {/* On a computer, the graphs sit two across. */}
      <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:items-start">
      <Card title="Quran by day" sub="Ayat read · today in apricot">
        <Bars {...bars} values={week.map(ayatOn)} unit="ayat" color="bg-vote" />
      </Card>

      <Card title="Prayers this week" sub={`Each square is one prayer · tahajjud on ${tahajjud} ${tahajjud === 1 ? "night" : "nights"}`}>
        <PrayerGrid {...bars} days={days} />
      </Card>

      <Card title="Fasting" sub={`${fasted} ${fasted === 1 ? "day" : "days"} this week`}>
        <Dots {...bars} on={week.map((k) => !!days[k]?.fasting)} label="Fasted" color="bg-khatm" />
      </Card>

      <Card title="Dhikr by phrase" sub={`All three to 33 on ${dhikrDays} ${dhikrDays === 1 ? "day" : "days"}`}>
        <div className="-mt-1 flex flex-wrap gap-x-3 gap-y-1">
          {DHIKR.map((d, i) => (
            <span key={d.id} className="flex items-center gap-1.5 text-[11px] text-body">
              <span className={`h-2.5 w-2.5 rounded-[3px] ${DHIKR_COLORS[i]}`} />
              {d.name}
            </span>
          ))}
        </div>
        <Stacked {...bars} parts={week.map((k) => DHIKR.map((d) => days[k]?.dhikr?.[d.id] ?? 0))} />
      </Card>

      <Card
        title="Water"
        headline={`${past.length ? (water / past.length).toFixed(1) : 0} glasses a day`}
        sub={`${meals} meal ${meals === 1 ? "habit" : "habits"} checked${moods.length ? ` · Mornings: ${moods.map(([f, n]) => `${f} ${n}`).join(", ")}` : ""}`}
      >
        <Bars {...bars} values={week.map((k) => days[k]?.water ?? 0)} max={GLASSES} unit="glasses" color="bg-[#5AA6C8]" />
      </Card>
      </div>
    </div>
  );
}

// Prayers as a grid: one row per prayer, one column per day. Tap a day to open it.
function PrayerGrid({ week, today, days, onDay }) {
  return (
    <div className="grid grid-cols-[56px_repeat(7,1fr)] items-center gap-1" role="table" aria-label="Prayers each day">
      <span />
      {week.map((k, i) => (
        <span key={k} className={`text-center text-[11px] ${k === today ? "font-bold text-ink" : "text-subtle"}`}>{LETTERS[i]}</span>
      ))}
      {[...PRAYERS, "Tahajjud"].map((p) => (
        <Row key={p} label={p}>
          {week.map((k) => {
            const yes = p === "Tahajjud" ? days[k]?.tahajjud : days[k]?.prayers?.[p];
            return (
              <button
                key={k}
                disabled={k > today}
                onClick={() => onDay(k)}
                aria-label={`${p}, ${fmt(k, { weekday: "long" })}: ${yes ? "prayed" : "not marked"}`}
                className={`h-4 rounded-[5px] disabled:opacity-40 ${yes ? (p === "Tahajjud" ? "bg-week" : "bg-here") : "bg-chip"}`}
              />
            );
          })}
        </Row>
      ))}
    </div>
  );
}

function Row({ label, children }) {
  return (
    <>
      <span className="text-[11px] text-muted">{label}</span>
      {children}
    </>
  );
}

// Dhikr per day, stacked by phrase in its own color.
function Stacked({ week, today, parts, onDay }) {
  const top = Math.max(1, ...parts.map((p) => p.reduce((a, b) => a + b, 0)));
  return (
    <div className="grid grid-cols-7 gap-1.5" role="list" aria-label="Dhikr each day">
      {week.map((k, i) => {
        const total = parts[i].reduce((a, b) => a + b, 0);
        return (
          <button
            key={k}
            role="listitem"
            disabled={k > today}
            onClick={() => onDay(k)}
            aria-label={`${fmt(k, { weekday: "long" })}: ${parts[i].map((n, j) => `${DHIKR[j].name} ${n}`).join(", ")}`}
            className="flex flex-col items-center gap-1 disabled:opacity-40"
          >
            <span className="flex h-16 w-full flex-col-reverse items-center gap-[2px]">
              {total === 0 ? (
                <span className="h-[3px] w-3.5 rounded bg-chip" />
              ) : (
                parts[i].map((n, j) =>
                  n ? <span key={j} className={`w-3.5 rounded-[3px] ${DHIKR_COLORS[j]}`} style={{ height: `${Math.max(6, (n / top) * 100)}%` }} /> : null
                )
              )}
            </span>
            <span className={`text-[11px] ${k === today ? "font-bold text-ink" : "text-subtle"}`}>{LETTERS[i]}</span>
          </button>
        );
      })}
    </div>
  );
}

function DayView({ day, rows, read }) {
  const ayat = rows.reduce((n, r) => n + r.ayat, 0);
  const prayed = prayedOn(day);
  return (
    <div className="mt-3 flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:items-start">
      <Card
        title="Quran"
        headline={ayat ? `${ayat} ayat` : read ? "Read" : "Not read"}
        sub={rows.length ? rows.map((r) => (r.first_key === r.last_key ? r.first_key : `${r.first_key}–${r.last_key}`)).join(" · ") : null}
      />
      <Card title="Prayer" headline={`${prayed} of 5`}>
        <div className="grid grid-cols-5 gap-1.5">
          {PRAYERS.map((p) => (
            <span
              key={p}
              className={`flex min-h-9 items-center justify-center rounded-xl text-[11px] font-semibold ${day?.prayers?.[p] ? "bg-here text-white" : "bg-chip text-muted"}`}
            >
              {p}
            </span>
          ))}
        </div>
        <div className="mt-2 flex flex-col">
          <YesNo label="Tahajjud" yes={day?.tahajjud} />
          <YesNo label="Fasting" yes={day?.fasting} />
        </div>
      </Card>
      <Card title="Dhikr" headline={dhikrTotal(day).toLocaleString()}>
        <div className="grid grid-cols-3 gap-1.5">
          {DHIKR.map((d) => {
            const n = day?.dhikr?.[d.id] ?? 0;
            return (
              <span key={d.id} className={`flex flex-col items-center rounded-xl py-2 ${n >= DHIKR_GOAL ? "bg-goldsoft text-goldink" : "bg-chip text-body"}`}>
                <span className="text-base font-bold">{n}</span>
                <span className="text-[11px]">{d.name}</span>
              </span>
            );
          })}
        </div>
      </Card>
      <Card title="Habits" headline={`${day?.water ?? 0} of ${GLASSES} glasses`} sub={day?.morning ? `Morning: ${day.morning}` : null}>
        <div className="flex flex-col">
          {MEALS.map((m) => (
            <YesNo key={m.id} label={m.title} yes={day?.meals?.[m.id]} />
          ))}
        </div>
      </Card>
    </div>
  );
}

function Card({ title, headline, sub, children }) {
  return (
    <section className="flex flex-col gap-2.5 rounded-[18px] border border-line bg-card p-4">
      <div className="flex flex-col gap-0.5">
        <span className={headline ? "text-xs font-semibold text-muted" : "font-serif text-[17px] text-ink"}>{title}</span>
        {headline && <span className="font-serif text-[22px] leading-tight text-ink">{headline}</span>}
        {sub && <span className="text-xs text-muted">{sub}</span>}
      </div>
      {children}
    </section>
  );
}

// One thin bar per day, Sunday to Saturday. Only the best day is labelled; tap a day to open it.
function Bars({ week, today, values, max, unit, onDay, color = "bg-teal" }) {
  const top = Math.max(max ?? 0, ...values, 1);
  const best = Math.max(...values);
  return (
    <div className="grid grid-cols-7 gap-1.5" role="list" aria-label={`${unit} each day`}>
      {week.map((k, i) => {
        const v = values[i];
        const future = k > today;
        return (
          <button
            key={k}
            role="listitem"
            disabled={future}
            onClick={() => onDay(k)}
            aria-label={`${fmt(k, { weekday: "long" })}: ${v} ${unit}`}
            title={`${fmt(k, { weekday: "short", month: "short", day: "numeric" })}: ${v} ${unit}`}
            className="flex flex-col items-center gap-1 disabled:opacity-40"
          >
            <span className="flex h-16 w-full flex-col items-center justify-end">
              {v === best && v > 0 && <span className="mb-0.5 text-[10px] font-semibold text-muted">{v}</span>}
              <span
                className={`w-3.5 rounded-t-[4px] ${v > 0 ? (k === today ? "bg-gold" : color) : "bg-chip"}`}
                style={{ height: v > 0 ? `${Math.max(8, (v / top) * 100)}%` : "3px" }}
              />
            </span>
            <span className={`text-[11px] ${k === today ? "font-bold text-ink" : "text-subtle"}`}>{LETTERS[i]}</span>
          </button>
        );
      })}
    </div>
  );
}

function Dots({ week, today, on, label, onDay, color = "bg-teal" }) {
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {week.map((k, i) => (
        <button
          key={k}
          disabled={k > today}
          onClick={() => onDay(k)}
          aria-label={`${fmt(k, { weekday: "long" })}: ${on[i] ? label : "no"}`}
          className="flex flex-col items-center gap-1 disabled:opacity-40"
        >
          <span className={`h-6 w-6 rounded-full ${on[i] ? color : "border-[1.5px] border-line"}`} />
          <span className={`text-[11px] ${k === today ? "font-bold text-ink" : "text-subtle"}`}>{LETTERS[i]}</span>
        </button>
      ))}
    </div>
  );
}

function YesNo({ label, yes }) {
  return (
    <span className="flex min-h-9 items-center justify-between border-b border-chip text-[13px] last:border-b-0">
      <span className="text-body">{label}</span>
      <span className={yes ? "font-semibold text-teal" : "text-subtle"}>{yes ? "Yes" : "No"}</span>
    </span>
  );
}
