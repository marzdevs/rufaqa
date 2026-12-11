"use client";

// Circle points: who's been reading and sharing this week (or all time), inside your circle only.
// Points come from reading days, finished juz, reflections and "Benefited" from friends. No points per
// ayah, so steady reading counts more than speed. Tap a row to see how someone earned theirs.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BottomNav from "../BottomNav";
import { getCurrentCircleId, loadCircle, loadPoints } from "@/lib/circle";
import { todayKey } from "@/lib/private";

const RULES = [
  ["Each day you read", 10],
  ["Each juz you finish", 50],
  ["Each reflection you share (up to 3 a day)", 5],
  ["Each Benefited from a friend", 2],
];

// This week starts on Sunday, in your own time zone (like the reading calendar).
function weekStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay());
  return { day: todayKey(d), at: d.toISOString() };
}

export default function CirclePoints() {
  const [circleId, setCircleId] = useState(undefined);
  const [circle, setCircle] = useState(null); // { name, members }
  const [tab, setTab] = useState("week");
  const [rows, setRows] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setCircleId(getCurrentCircleId());
  }, []);

  useEffect(() => {
    if (!circleId) return;
    loadCircle(circleId)
      .then((d) => setCircle({ name: d.circle.name, members: d.members }))
      .catch((err) => setError(err.message));
  }, [circleId]);

  useEffect(() => {
    if (!circleId) return;
    let live = true;
    loadPoints(circleId, tab === "week" ? weekStart() : null)
      .then((data) => live && setRows(data))
      .catch((err) => live && setError(err.message));
    return () => {
      live = false;
    };
  }, [circleId, tab]);

  // Rows with names and colors, ranked; people with the same points share a place.
  const ranked = useMemo(() => {
    if (!rows || !circle) return null;
    const people = Object.fromEntries(circle.members.map((m) => [m.id, m]));
    let place = 0;
    let last = null;
    return rows
      .filter((r) => people[r.member])
      .map((r, i) => {
        if (r.points !== last) {
          place = i + 1;
          last = r.points;
        }
        return { ...r, place, person: people[r.member] };
      });
  }, [rows, circle]);

  if (circleId === null) {
    return (
      <p className="text-sm text-muted">
        Join a circle first. <Link href="/" className="font-bold text-teal">Go to start</Link>
      </p>
    );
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
        <h1 className="font-serif text-[31px] leading-tight">Circle points</h1>
        <span className="text-sm text-muted">Only your circle sees this. Read steadily, share what benefits.</span>
      </div>

      <div role="tablist" aria-label="Period" className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-chip p-1">
        {[
          ["week", "This week"],
          ["all", "All time"],
        ].map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              setTab(id);
              setRows(null);
              setOpen(null);
            }}
            className={`min-h-10 rounded-lg text-sm font-bold ${tab === id ? "bg-card text-teal shadow-sm" : "text-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="mt-3 text-sm text-coral">{error}</p>}

      {!ranked ? (
        !error && <p className="mt-4 text-sm text-muted">Loading…</p>
      ) : (
        <ul className="mt-3 flex flex-col rounded-[18px] border border-line bg-card px-3.5 py-1">
          {ranked.map((r) => {
            const isOpen = open === r.member;
            return (
              <li key={r.member} className="border-b border-chip last:border-b-0">
                <button
                  onClick={() => setOpen(isOpen ? null : r.member)}
                  aria-expanded={isOpen}
                  className="flex min-h-[60px] w-full items-center gap-3 text-left"
                >
                  <span className="w-5 flex-shrink-0 text-center text-sm font-bold text-muted">{r.place}</span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold"
                    style={{ background: r.person.color }}
                  >
                    {r.person.initial}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">
                    {r.person.name}
                    {r.person.isMe && <span className="font-normal text-muted"> (you)</span>}
                  </span>
                  <span className="flex flex-shrink-0 items-baseline gap-1">
                    <span className="text-lg font-bold text-ink">{r.points}</span>
                    <span className="text-xs text-muted">pts</span>
                  </span>
                </button>
                {isOpen && (
                  <dl className="mb-3 ml-8 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 rounded-xl bg-sand px-3 py-2 text-xs">
                    <dt className="text-body">{r.days_read} {r.days_read === 1 ? "day" : "days"} read</dt>
                    <dd className="text-right font-semibold">{r.days_read * 10}</dd>
                    <dt className="text-body">{r.juz_finished} juz finished</dt>
                    <dd className="text-right font-semibold">{r.juz_finished * 50}</dd>
                    <dt className="text-body">{r.reflections_shared} {r.reflections_shared === 1 ? "reflection" : "reflections"} shared</dt>
                    <dd className="text-right font-semibold">{r.reflections_shared * 5}</dd>
                    <dt className="text-body">{r.benefited} Benefited from friends</dt>
                    <dd className="text-right font-semibold">{r.benefited * 2}</dd>
                  </dl>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <section className="mt-4 flex flex-col gap-1.5 rounded-[18px] border border-line bg-card p-3.5">
        <span className="text-sm font-semibold">How points work</span>
        <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-xs">
          {RULES.map(([label, pts]) => (
            <div key={label} className="contents">
              <dt className="text-body">{label}</dt>
              <dd className="text-right font-semibold">{pts}</dd>
            </div>
          ))}
        </dl>
        <span className="text-xs text-subtle">
          No points per ayah, so reading fast never beats reading steadily. This week starts on Sunday. Prayers, du&apos;a and
          your private pages never count.
        </span>
      </section>
    </main>
  );
}
