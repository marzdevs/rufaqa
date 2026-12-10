"use client";

// Your profile and progress. Only you see this page.
// Reading days, tafsir, prayers and du'a come from this device; reflections and your spot come from your circle.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getCurrentCircleId, loadCircle, loadMyJournal } from "@/lib/circle";
import { PORTION } from "@/lib/portion";
import { READ_DAYS, TAFSIR_SEEN, savedDays, todayKey, useToday } from "@/lib/private";
import { DAY_PREFIX, PRAYERS } from "@/lib/day";
import BottomNav from "../BottomNav";
import PrivateNote from "../my-day/PrivateNote";

const DAYS = 30;

export default function Me() {
  const today = useToday();
  const [local, setLocal] = useState(null); // everything read from this device
  const [circle, setCircle] = useState(null); // { name, me } from Supabase
  const [journal, setJournal] = useState(null);

  useEffect(() => {
    if (!today) return;
    const list = (key) => JSON.parse(localStorage.getItem(key) ?? "[]");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setLocal({
      name: localStorage.getItem("rufaqa:name") || "You",
      readDays: new Set(list(READ_DAYS)),
      tafsirSeen: list(TAFSIR_SEEN).length,
      days: savedDays(DAY_PREFIX),
      duas: list("rufaqa:duas"),
      spot: localStorage.getItem(`rufaqa:spot:${PORTION.chapter}`),
    });

    const id = getCurrentCircleId();
    if (id) {
      loadCircle(id)
        .then(({ circle: c, members }) => setCircle({ name: c.name, me: members.find((m) => m.isMe) }))
        .catch(() => {});
    }
    loadMyJournal()
      .then(setJournal)
      .catch(() => setJournal([]));
  }, [today]);

  // The last 30 days, oldest first, with what you did on each.
  const grid = useMemo(() => {
    if (!today || !local) return [];
    const byDate = Object.fromEntries(local.days.map((d) => [d.date, d]));
    return Array.from({ length: DAYS }, (_, i) => {
      const d = new Date(today + "T12:00:00");
      d.setDate(d.getDate() - (DAYS - 1 - i));
      const key = todayKey(d);
      return { key, read: local.readDays.has(key), isToday: key === today, day: byDate[key] };
    });
  }, [today, local]);

  if (!local) return <p className="text-sm text-muted">Loading…</p>;

  const readCount = grid.filter((g) => g.read).length;
  const tracked = grid.filter((g) => g.day);
  const prayed = tracked.reduce((n, g) => n + PRAYERS.filter((p) => g.day.prayers?.[p]).length, 0);
  const tahajjud = tracked.filter((g) => g.day.tahajjud).length;
  const shared = journal?.filter((e) => e.kind === "reflection").length;
  const notes = journal?.filter((e) => e.kind === "note").length;
  const duasDone = local.duas.filter((d) => d.done).length;

  const spotKey = circle?.me?.verseKey ?? local.spot;
  const done = spotKey ? Number(spotKey.split(":")[1]) - PORTION.from + 1 : 0;
  const total = PORTION.to - PORTION.from + 1;

  return (
    <main className="flex flex-col pb-24">
      <BottomNav active="" />
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F6D7CC] font-serif text-2xl">
          {local.name.charAt(0).toUpperCase()}
        </span>
        <div className="flex min-w-0 flex-col">
          <h1 className="truncate font-serif text-[31px] leading-tight">{local.name}</h1>
          <span className="truncate text-[13px] text-muted">{circle ? circle.name : "Not in a circle yet"}</span>
        </div>
      </div>
      <PrivateNote>Only you see this page.</PrivateNote>

      <div className="mt-3.5 grid grid-cols-3 gap-2">
        <Stat value={readCount} label={`Days read (last ${DAYS})`} />
        <Stat value={shared ?? "–"} label="Reflections shared" />
        <Stat value={local.tafsirSeen} label="Tafsir passages read" />
      </div>

      <span className="mt-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted">Last {DAYS} days</span>
      <div
        role="img"
        aria-label={`You read on ${readCount} of the last ${DAYS} days`}
        className="mt-2 grid grid-cols-10 gap-[5px]"
      >
        {grid.map((g) => (
          <span
            key={g.key}
            title={g.key}
            className={`h-[26px] rounded-[7px] ${
              g.read ? "bg-teal" : g.isToday ? "border-2 border-gold bg-white" : "border border-line bg-white"
            }`}
          />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-[#6B7C80]">
        <span>{DAYS} days ago</span>
        <span>Today</span>
      </div>

      <section className="mt-4 flex flex-col gap-2.5 rounded-[18px] bg-teal p-4 text-white">
        <div className="flex justify-between text-sm">
          <span className="font-bold">Today&apos;s portion</span>
          <span className="text-xs text-[#BFE0DC]">
            Al-Mulk {PORTION.chapter}:{PORTION.from}–{PORTION.to}
          </span>
        </div>
        <div className="h-2 rounded-full bg-[#2A7A7E]">
          <div className="h-2 rounded-full bg-gold" style={{ width: `${(done / total) * 100}%` }} />
        </div>
        <span className="text-xs text-[#D7ECE9]">
          {done === 0 ? "Not started yet" : done === total ? "Finished today's portion" : `Stopped at ${spotKey} · ${done} of ${total} ayat`}
        </span>
        <Link href="/read" className="flex min-h-11 items-center justify-center rounded-full bg-white text-sm font-bold text-teal">
          {done === total ? "Read it again" : done === 0 ? "Start reading" : "Continue reading"}
        </Link>
      </section>

      <section className="mt-3 flex flex-col rounded-[18px] border border-line bg-white px-4 py-1">
        <Row label="Prayers" value={tracked.length ? `${prayed} of ${tracked.length * 5} on the ${tracked.length} ${tracked.length === 1 ? "day" : "days"} you tracked` : "Not tracked yet"} href="/my-day" />
        <Row label="Tahajjud" value={`${tahajjud} ${tahajjud === 1 ? "night" : "nights"} in the last ${DAYS} days`} href="/my-day" />
        <Row label="Du'a list" value={local.duas.length ? `${local.duas.length} du'as · ${duasDone} ticked` : "Empty"} href="/my-day" />
        <Row label="Private journal notes" value={notes ?? "–"} href="/journal" />
      </section>

      <p className="mt-3 text-center text-xs text-[#6B7C80]">
        Prayers, du&apos;a and reading days are saved on this device only.
      </p>
    </main>
  );
}

function Stat({ value, label }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-[18px] border border-line bg-white p-3">
      <span className="font-serif text-[26px] text-teal">{value}</span>
      <span className="text-xs leading-tight text-muted">{label}</span>
    </div>
  );
}

function Row({ label, value, href }) {
  return (
    <Link href={href} className="flex min-h-[52px] items-center justify-between gap-3 border-b border-[#F0EAE0] last:border-b-0">
      <span className="text-sm font-semibold">{label}</span>
      <span className="text-right text-xs text-muted">{value}</span>
    </Link>
  );
}
