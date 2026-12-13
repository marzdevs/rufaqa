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
import { useT } from "@/lib/lang";
import { juzLabel } from "@/lib/quranIndex";
import { LangSwitch } from "../LangRoot";

const DAYS = 30;

export default function Me() {
  const today = useToday();
  const [local, setLocal] = useState(null); // everything read from this device
  const [circle, setCircle] = useState(null); // { name, me } from Supabase
  const [journal, setJournal] = useState(null);
  const [colorNote, setColorNote] = useState(null);
  const { t, ar } = useT();

  // Your circle: your spot, your color, and who has which color (for the Settings picker).
  const loadMine = useCallback(() => {
    const id = getCurrentCircleId();
    if (!id) return;
    loadCircle(id)
      .then(({ circle: c, members, index }) => {
        const me = members.find((m) => m.isMe);
        setCircle({
          id: c.id,
          name: c.name,
          me,
          taken: Object.fromEntries(members.filter((m) => !m.isMe).map((m) => [m.colorId, m.name])),
          label: me && juzLabel(index, me.juz),
          labelAr: me && juzLabel(index, me.juz, true),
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

  if (!local) return <p className="text-sm text-muted">{t("Loading…")}</p>;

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
          <span className="truncate text-[13px] text-muted">{circle ? circle.name : t("Not in a circle yet")}</span>
        </div>
      </div>
      <PrivateNote>{t("Only you see this page.")}</PrivateNote>

      <div className="mt-3.5 grid grid-cols-3 gap-2">
        <Stat value={readCount} label={t("Days read (last {n})", { n: DAYS })} />
        <Stat value={shared ?? "–"} label={t("Reflections shared")} />
        <Stat value={local.tafsirSeen} label={t("Tafsir passages read")} />
      </div>

      <span className="mt-4 font-serif text-[17px] font-semibold text-ink">{t("Last {n} days", { n: DAYS })}</span>
      <div
        role="img"
        aria-label={t("You read on {n} of the last {total} days", { n: readCount, total: DAYS })}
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
        <span>{t("{n} days ago", { n: DAYS })}</span>
        <span>{t("Today")}</span>
      </div>

      {me ? (
        <section className="mt-4 flex flex-col gap-2.5 rounded-[18px] bg-teal p-4 text-white">
          <div className="flex justify-between gap-2 text-sm">
            <span className="font-bold">{t("Juz {n}", { n: me.juz })}</span>
            <span className="truncate text-xs text-tealline">{ar ? circle.labelAr : circle.label}</span>
          </div>
          <div className="h-2 rounded-full bg-teal2">
            <div className="h-2 rounded-full bg-gold" style={{ width: `${(done / total) * 100}%` }} />
          </div>
          <span className="text-xs text-tealline">
            {done === 0
              ? t("Not started yet")
              : done === total
                ? t("Finished Juz {n}", { n: me.juz })
                : `${t("Stopped at {key}", { key: me.verseKey })} · ${t("{n} of {total} ayat", { n: done, total })}`}
            {me.lastFinish && ` · ${t("Finished Juz {n}", { n: me.lastFinish.juz })}`}
          </span>
          <Link href={`/read/juz/${me.juz}`} className="flex min-h-11 items-center justify-center rounded-xl bg-card text-sm font-bold text-teal">
            {done === 0 ? t("Start Juz {n}", { n: me.juz }) : t("Continue reading")}
          </Link>
        </section>
      ) : (
        <Link href="/read" className="mt-4 flex min-h-12 items-center justify-center rounded-xl bg-teal text-sm font-bold text-white">
          {t("Read the Quran")}
        </Link>
      )}

      <section className="mt-3 flex flex-col rounded-[18px] border border-line bg-card px-4 py-1">
        <Row
          label={t("Prayers")}
          value={
            tracked.length
              ? t(tracked.length === 1 ? "{n} of {total} on the 1 day you tracked" : "{n} of {total} on the {days} days you tracked", { n: prayed, total: tracked.length * 5, days: tracked.length })
              : t("Not tracked yet")
          }
          href="/my-day"
        />
        <Row label={t("Tahajjud")} value={t(tahajjud === 1 ? "1 night in the last {days} days" : "{n} nights in the last {days} days", { n: tahajjud, days: DAYS })} href="/my-day" />
        <Row label={t("Days fasted")} value={t(fasted === 1 ? "1 day in the last {days} days" : "{n} days in the last {days} days", { n: fasted, days: DAYS })} href="/my-day" />
        <Row label={t("Dhikr")} value={dhikr ? t("{n} in the last {days} days", { n: dhikr.toLocaleString(), days: DAYS }) : t("Not counted yet")} href="/my-day" />
        <Row label={t("Du'a list")} value={local.duas.length ? t("{n} du'as · {done} ticked", { n: local.duas.length, done: duasDone }) : t("Empty")} href="/my-day" />
        <Row label={t("Private journal notes")} value={notes ?? "–"} href="/journal" />
      </section>

      <Link href="/stats" className="mt-3 flex min-h-12 items-center justify-between rounded-[18px] border border-line bg-card px-4">
        <span className="text-sm font-bold">{t("Your stats by day and week")}</span>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" className="flip-rtl stroke-teal" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
      </Link>

      <p className="mt-3 text-center text-xs text-subtle">
        {t("Prayers, fasting, dhikr, du'a and reading days are saved on this device only.")}
      </p>

      {/* Language: always here, so you can switch back from any circle. */}
      <section className="mt-5 flex flex-col gap-2">
        <h2 className="font-serif text-[17px] font-semibold">{t("Language")}</h2>
        <div className="flex flex-col gap-2 rounded-[18px] border border-line bg-card p-3.5">
          <LangSwitch className="self-start" />
          <span className="text-xs text-subtle">
            {t("The app's words change. The Quran text stays as it is; in Arabic, tafsir is shown in Arabic from the Quran Foundation API.")}
          </span>
        </div>
      </section>

      {circle?.me && (
        <section className="mt-5 flex flex-col gap-2">
          <h2 className="font-serif text-[17px] font-semibold">{t("Settings")}</h2>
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
                <span className="text-sm font-semibold">{t("Your color")}</span>
                <span className="text-xs text-muted">{t("How {circle} sees you, with your name", { circle: circle.name })}</span>
              </span>
            </div>
            <ColorPicker
              value={circle.me.colorId}
              taken={circle.taken}
              onChange={async (colorId) => {
                localStorage.setItem("rufaqa:color", colorId);
                const got = await setMyColor(circle.id, colorId).catch(() => null);
                setColorNote(got && got !== colorId ? t("Someone took that color just now, so you got the closest free one.") : null);
                loadMine();
              }}
            />
            <span className="text-xs text-subtle">{t("Light shades on top, deep below. A letter means a companion already has that color.")}</span>
            {colorNote && <p role="status" className="text-xs text-body">{colorNote}</p>}
          </div>
        </section>
      )}

      <QuranConnect />

      {/* Waitlist for the future phone app (a Tally form; Rufaqa stores nothing here). */}
      <a
        href="https://tally.so/r/laNzgV"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex min-h-12 items-center justify-between gap-3 rounded-[18px] border border-line bg-card px-4 py-2.5"
      >
        <span className="flex flex-col">
          <span className="text-sm font-bold">{t("Want Rufaqa as a phone app?")}</span>
          <span className="text-xs text-muted">{t("Join the beta list for iPhone and Android.")}</span>
        </span>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" className="flip-rtl shrink-0 stroke-teal" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
      </a>

      {/* Credits the Quran Foundation Developer Terms ask for, in a place that's easy to find: where every
          piece of Quran content comes from, and that Rufaqa never writes or changes any of it. */}
      <section aria-label={t("Where the text comes from")} className="mt-4 flex flex-col gap-3 rounded-[18px] border border-line bg-card p-3.5 text-xs text-body">
        <span className="font-serif text-[17px] font-semibold text-ink">{t("Where the text comes from")}</span>
        <dl className="flex flex-col gap-2.5">
          {[
            ["Arabic text and translation", t("Uthmani Arabic with tajweed marks, and Saheeh International, from the Quran Foundation Content API.")],
            ["Tafsir", t("Ibn Kathir (English and Arabic) and Tafsir al-Muyassar, from the Quran Foundation Content API.")],
            ["Recitation", t("{name}, recorded audio from Quran.com.", { name: RECITATION.name })],
            ["Community reflections", t("Personal reflections from QuranReflect, each with its author. They are not tafsir.")],
          ].map(([title, text]) => (
            <div key={title} className="flex flex-col gap-0.5 rounded-xl bg-chip px-3 py-2.5">
              <dt className="text-[13px] font-semibold text-ink">{t(title)}</dt>
              <dd className="text-muted">{text}</dd>
            </div>
          ))}
        </dl>
        <p className="leading-relaxed">
          {t("Rufaqa never writes, edits or generates Quran text, translation or tafsir. Each ayah shows its own citation.")}
        </p>
        <a href="https://quran.foundation/" target="_blank" rel="noopener noreferrer" className="self-start font-semibold text-teal underline underline-offset-2">
          {t("Quran data provided by Quran Foundation.")}
        </a>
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
      <span className="text-end text-xs text-muted">{value}</span>
    </Link>
  );
}
