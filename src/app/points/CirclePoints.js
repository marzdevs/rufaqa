"use client";

// Circle points: who's been reading and sharing this week (or all time), inside your circle only.
// Points come from reading days, finished juz, reflections and "Benefited" from friends. No points per
// ayah, so steady reading counts more than speed. Tap a row to see how someone earned theirs.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BottomNav from "../BottomNav";
import { getCurrentCircleId, loadCircle, loadPoints } from "@/lib/circle";
import { todayKey } from "@/lib/private";
import { PointsArt } from "../CardArt";
import { useT } from "@/lib/lang";

// Each rule with the color of the card it belongs to on Circle home.
const RULES = [
  ["Each day you read", 10, "bg-vote"],
  ["Each juz you finish", 50, "bg-khatm"],
  ["Each reflection you share (up to 3 a day)", 5, "bg-talk"],
  ["Each Benefited from a friend", 2, "bg-cheers"],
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
  const { t } = useT();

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

  const top = ranked?.[0]?.points ?? 0;

  if (circleId === null) {
    return (
      <p className="text-sm text-muted">
        {t("Join a circle first.")} <Link href="/" className="font-bold text-teal">{t("Go to start")}</Link>
      </p>
    );
  }

  return (
    <main className="flex flex-col pb-24">
      <BottomNav active="/" />
      <Link
        href="/"
        aria-label={t("Back to circle")}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-teal"
      >
        <svg aria-hidden="true" className="flip-rtl" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </Link>
      {/* The deep violet card from Circle home, with its rising steps, holding the title and the tabs. */}
      <section className="relative mt-3 overflow-hidden rounded-[20px] bg-points px-4 pb-4 pt-4 text-white">
        <div aria-hidden="true" className="absolute end-0 top-3 h-[88px] w-[130px]">
          <PointsArt />
        </div>
        <div className="relative flex max-w-[190px] flex-col gap-0.5">
          <span className="text-xs text-pointssub">{circle ? circle.name : "\u00a0"}</span>
          <h1 className="font-serif text-[27px] leading-tight">{t("Circle points")}</h1>
          <span className="text-xs text-pointssub">{t("Only your circle sees this. Read steadily, share what benefits.")}</span>
        </div>
      <div role="tablist" aria-label={t("Period")} className="relative mt-4 grid grid-cols-2 gap-1 rounded-xl bg-white/15 p-1">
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
            className={`min-h-10 rounded-lg text-sm font-bold ${tab === id ? "bg-white text-points" : "text-white"}`}
          >
            {t(label)}
          </button>
        ))}
      </div>
      </section>

      {error && <p className="mt-3 text-sm text-coral">{t(error)}</p>}

      {!ranked ? (
        !error && <p className="mt-4 text-sm text-muted">{t("Loading…")}</p>
      ) : (
        <ul className="mt-3 flex flex-col rounded-[18px] border border-line bg-card px-3.5 py-1">
          {ranked.map((r) => {
            const isOpen = open === r.member;
            return (
              <li key={r.member} className="border-b border-chip last:border-b-0">
                <button
                  onClick={() => setOpen(isOpen ? null : r.member)}
                  aria-expanded={isOpen}
                  className="flex min-h-[60px] w-full items-center gap-3 text-start"
                >
                  <span
                    className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      r.place === 1 && r.points > 0 ? "bg-moon text-goldink" : "bg-chip text-muted"
                    }`}
                  >
                    {r.place}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold"
                    style={{ background: r.person.color }}
                  >
                    {r.person.initial}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="truncate text-[15px] font-semibold">
                      {r.person.name}
                      {r.person.isMe && <span className="font-normal text-muted"> {t("(you)")}</span>}
                    </span>
                    {/* How far along, next to the top of the circle. */}
                    <span className="h-1.5 overflow-hidden rounded-full bg-chip">
                      <span className="block h-full rounded-full bg-points" style={{ width: `${top ? Math.max(4, (r.points / top) * 100) : 0}%` }} />
                    </span>
                  </span>
                  <span className="flex flex-shrink-0 items-baseline gap-1">
                    <span className="text-lg font-bold text-ink">{r.points}</span>
                    <span className="text-xs text-muted">{t("pts")}</span>
                  </span>
                </button>
                {isOpen && (
                  <dl className="mb-3 ms-8 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 rounded-xl bg-sand px-3 py-2 text-xs">
                    <dt className="text-body">{t(r.days_read === 1 ? "1 day read" : "{n} days read", { n: r.days_read })}</dt>
                    <dd className="text-end font-semibold">{r.days_read * 10}</dd>
                    <dt className="text-body">{t("{n} juz finished", { n: r.juz_finished })}</dt>
                    <dd className="text-end font-semibold">{r.juz_finished * 50}</dd>
                    <dt className="text-body">{t(r.reflections_shared === 1 ? "1 reflection shared" : "{n} reflections shared", { n: r.reflections_shared })}</dt>
                    <dd className="text-end font-semibold">{r.reflections_shared * 5}</dd>
                    <dt className="text-body">{t("{n} Benefited from friends", { n: r.benefited })}</dt>
                    <dd className="text-end font-semibold">{r.benefited * 2}</dd>
                  </dl>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <section className="mt-4 flex flex-col gap-2 rounded-[20px] bg-everyone p-4 text-everyoneink">
        <span className="font-serif text-[17px]">{t("How points work")}</span>
        <dl className="flex flex-col">
          {RULES.map(([label, pts, color]) => (
            <div key={label} className="flex min-h-10 items-center gap-2.5 border-b border-everyoneline last:border-b-0">
              <span aria-hidden="true" className={`h-3 w-3 flex-shrink-0 rounded-full ${color}`} />
              <dt className="flex-1 text-[13px]">{t(label)}</dt>
              <dd className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold">{pts}</dd>
            </div>
          ))}
        </dl>
        <span className="text-xs leading-relaxed text-everyonesub">
          {t("No points per ayah, so reading fast never beats reading steadily. This week starts on Sunday. Prayers, du'a and your private pages never count.")}
        </span>
      </section>
    </main>
  );
}
