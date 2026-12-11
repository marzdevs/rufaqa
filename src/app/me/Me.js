"use client";

// Your profile and progress. Only you see this page.
// Reading days, tafsir, prayers and du'a come from this device; reflections and your spot come from your circle.

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getCurrentCircleId, loadCircle, loadMyJournal, setMyColor } from "@/lib/circle";
import { READ_DAYS, TAFSIR_SEEN, savedDays, todayKey, useToday } from "@/lib/private";
import { DAY_PREFIX, PRAYERS } from "@/lib/day";
import BottomNav from "../BottomNav";
import PrivateNote from "../my-day/PrivateNote";
import ColorPicker from "../ColorPicker";
import QuranConnect from "./QuranConnect";
import { RECITATION } from "@/lib/recitation";

const DAYS = 30;

export default function Me() {
  const today = useToday();
  const [local, setLocal] = useState(null); // everything read from this device
  const [circle, setCircle] = useState(null); // { name, me } from Supabase
  const [journal, setJournal] = useState(null);
  const [colorNote, setColorNote] = useState(null);

  // Your circle: your spot, your color, and who has which color (for the Settings picker).
  const loadMine = useCallback(() => {
    const id = getCurrentCircleId();
    if (!id) return;
    loadCircle(id)
      .then(({ circle: c, members, index }) => {
        const me = members.find((m) => m.isMe);
        const j = me && index.juz[me.juz - 1];
        const label = j && [index.surahs[j.surahs[0] - 1].name, index.surahs[j.surahs[j.surahs.length - 1] - 1].name];
        setCircle({
          id: c.id,
          name: c.name,
          me,
          taken: Object.fromEntries(members.filter((m) => !m.isMe).map((m) => [m.colorId, m.name])),
          label: label && (label[0] === label[1] ? label[0] : label.join(" to ")),
        });
      })
      .catch(() => {});
  }, []);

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
    });

    loadMine();
    loadMyJournal()
      .then(setJournal)
      .catch(() => setJournal([]));
  }, [today, loadMine]);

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
  const fasted = tracked.filter((g) => g.day.fasting).length;
  const dhikr = tracked.reduce((n, g) => n + Object.values(g.day.dhikr ?? {}).reduce((a, b) => a + b, 0), 0);
  const shared = journal?.filter((e) => e.kind === "reflection").length;
  const notes = journal?.filter((e) => e.kind === "note").length;
  const duasDone = local.duas.filter((d) => d.done).length;

  const me = circle?.me;
  const done = me?.done ?? 0;
  const total = me?.total ?? 1;

  return (
    <main className="flex flex-col pb-24">
      <BottomNav active="" />
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-14 w-14 items-center justify-center rounded-full font-serif text-2xl"
          style={{ background: circle?.me?.color ?? "var(--chip)" }}
        >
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

      <span className="mt-4 font-serif text-[17px] font-semibold text-ink">Last {DAYS} days</span>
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
              g.read ? "bg-teal" : g.isToday ? "border-2 border-gold bg-card" : "border border-line bg-card"
            }`}
          />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-subtle">
        <span>{DAYS} days ago</span>
        <span>Today</span>
      </div>

      {me ? (
        <section className="mt-4 flex flex-col gap-2.5 rounded-[18px] bg-teal p-4 text-white">
          <div className="flex justify-between gap-2 text-sm">
            <span className="font-bold">Juz {me.juz}</span>
            <span className="truncate text-xs text-tealline">{circle.label}</span>
          </div>
          <div className="h-2 rounded-full bg-teal2">
            <div className="h-2 rounded-full bg-gold" style={{ width: `${(done / total) * 100}%` }} />
          </div>
          <span className="text-xs text-tealline">
            {done === 0 ? "Not started yet" : done === total ? `Finished Juz ${me.juz}` : `Stopped at ${me.verseKey} · ${done} of ${total} ayat`}
            {me.lastFinish && ` · Finished Juz ${me.lastFinish.juz}`}
          </span>
          <Link href={`/read/juz/${me.juz}`} className="flex min-h-11 items-center justify-center rounded-xl bg-card text-sm font-bold text-teal">
            {done === 0 ? `Start Juz ${me.juz}` : "Continue reading"}
          </Link>
        </section>
      ) : (
        <Link href="/read" className="mt-4 flex min-h-12 items-center justify-center rounded-xl bg-teal text-sm font-bold text-white">
          Read the Quran
        </Link>
      )}

      <section className="mt-3 flex flex-col rounded-[18px] border border-line bg-card px-4 py-1">
        <Row label="Prayers" value={tracked.length ? `${prayed} of ${tracked.length * 5} on the ${tracked.length} ${tracked.length === 1 ? "day" : "days"} you tracked` : "Not tracked yet"} href="/my-day" />
        <Row label="Tahajjud" value={`${tahajjud} ${tahajjud === 1 ? "night" : "nights"} in the last ${DAYS} days`} href="/my-day" />
        <Row label="Days fasted" value={`${fasted} ${fasted === 1 ? "day" : "days"} in the last ${DAYS} days`} href="/my-day" />
        <Row label="Dhikr" value={dhikr ? `${dhikr.toLocaleString()} in the last ${DAYS} days` : "Not counted yet"} href="/my-day" />
        <Row label="Du'a list" value={local.duas.length ? `${local.duas.length} du'as · ${duasDone} ticked` : "Empty"} href="/my-day" />
        <Row label="Private journal notes" value={notes ?? "–"} href="/journal" />
      </section>

      <Link href="/stats" className="mt-3 flex min-h-12 items-center justify-between rounded-[18px] border border-line bg-card px-4">
        <span className="text-sm font-bold">Your stats by day and week</span>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" className="stroke-teal" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
      </Link>

      <p className="mt-3 text-center text-xs text-subtle">
        Prayers, fasting, dhikr, du&apos;a and reading days are saved on this device only.
      </p>

      {circle?.me && (
        <section className="mt-5 flex flex-col gap-2">
          <h2 className="font-serif text-[17px] font-semibold">Settings</h2>
          <div className="flex flex-col gap-2 rounded-[18px] border border-line bg-card p-3.5">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold"
                style={{ background: circle.me.color }}
              >
                {circle.me.initial}
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-semibold">Your color</span>
                <span className="text-xs text-muted">How {circle.name} sees you, with your name</span>
              </span>
            </div>
            <ColorPicker
              value={circle.me.colorId}
              taken={circle.taken}
              onChange={async (colorId) => {
                localStorage.setItem("rufaqa:color", colorId);
                const got = await setMyColor(circle.id, colorId).catch(() => null);
                setColorNote(got && got !== colorId ? "Someone took that color just now, so you got the closest free one." : null);
                loadMine();
              }}
            />
            <span className="text-xs text-subtle">Light shades on top, deep below. A letter means a companion already has that color.</span>
            {colorNote && <p role="status" className="text-xs text-body">{colorNote}</p>}
          </div>
        </section>
      )}

      <QuranConnect />

      {/* Credits the Quran Foundation Developer Terms ask for, in a place that's easy to find. */}
      <section aria-label="Sources" className="mt-4 flex flex-col gap-1 rounded-[18px] border border-line bg-card p-3.5 text-xs text-body">
        <span className="text-sm font-semibold text-ink">Sources</span>
        <p>Quran data provided by Quran Foundation.</p>
        <p className="text-muted">
          Arabic text, translation (Saheeh International), tafsir, tajweed marks and quarter marks come from the
          Quran Foundation API, and each ayah shows its own citation. Recitation by {RECITATION.name}.
        </p>
      </section>
    </main>
  );
}

function Stat({ value, label }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-[18px] border border-line bg-card p-3">
      <span className="font-serif text-[26px] text-teal">{value}</span>
      <span className="text-xs leading-tight text-muted">{label}</span>
    </div>
  );
}

function Row({ label, value, href }) {
  return (
    <Link href={href} className="flex min-h-[52px] items-center justify-between gap-3 border-b border-chip last:border-b-0">
      <span className="text-sm font-semibold">{label}</span>
      <span className="text-right text-xs text-muted">{value}</span>
    </Link>
  );
}
