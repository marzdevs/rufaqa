"use client";

// Your journal: notes linked to an ayah or free notes. Private by default.
// "Share with my circle" posts the note as a circle reflection (Circle talk, pinned to its ayah),
// and it stays listed here as "Shared with circle". Reflections from the reader show here too.

import { useCallback, useEffect, useMemo, useState } from "react";
import { deleteJournalEntry, deleteReflection, getCurrentCircleId, loadMyJournal, postReflection, saveJournalEntry } from "@/lib/circle";
import BottomNav from "../BottomNav";
import { DeskArt } from "../CardArt";
import { useT } from "@/lib/lang";

// One tap starts an entry with one of these as its title. Prompts for your own writing only.
const PROMPTS = [
  ["An ayah that stayed with me", "bg-journaltint text-talk"],
  ["Something I'm grateful for", "bg-journaltint text-talk"],
  ["A du'a I'm making", "bg-journaltint text-talk"],
];

const FILTERS = [
  ["all", "All"],
  ["verse", "From verses"],
  ["free", "Free notes"],
];

export default function Journal({ surahs }) {
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [writing, setWriting] = useState(false); // false, or the title to start with ("" for none)
  const [circleId, setCircleId] = useState(null);
  const [weekDays, setWeekDays] = useState(0);
  const [week, setWeek] = useState([]); // the last 7 days: [{ key, at, on }]
  const { t, ar } = useT();

  const refresh = useCallback(() => {
    loadMyJournal()
      .then((list) => {
        setEntries(list);
        // Days you wrote in the last 7, for a gentle nudge in the header.
        const since = Date.now() - 7 * 86400000;
        setWeekDays(new Set(list.filter((e) => new Date(e.created_at) > since).map((e) => new Date(e.created_at).toDateString())).size);
        const wrote = new Set(list.map((e) => new Date(e.created_at).toDateString()));
        setWeek(
          Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - 6 + i);
            return { key: d.toDateString(), at: d.getTime(), on: wrote.has(d.toDateString()) };
          })
        );
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setCircleId(getCurrentCircleId());
    refresh();
  }, [refresh]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (entries ?? []).filter(
      (e) =>
        (filter === "all" || (filter === "verse" ? e.verse_key : !e.verse_key)) &&
        (!q || `${e.title ?? ""} ${e.body} ${e.verse_key ?? ""}`.toLowerCase().includes(q))
    );
  }, [entries, query, filter]);

  // Ayat you wrote about (one chip each) and a small count, for the left column on a computer.
  const ayat = useMemo(() => [...new Set((entries ?? []).map((e) => e.verse_key).filter(Boolean))], [entries]);
  const counts = useMemo(() => {
    const list = entries ?? [];
    return {
      shared: list.filter((e) => e.kind === "reflection").length,
      private: list.filter((e) => e.kind !== "reflection").length,
      free: list.filter((e) => !e.verse_key).length,
    };
  }, [entries]);


  async function remove(entry) {
    const msg = entry.kind === "reflection"
      ? t("Delete this reflection? Your circle won't see it anymore.")
      : t("Delete this journal entry? This can't be undone.");
    if (!confirm(msg)) return;
    await (entry.kind === "reflection" ? deleteReflection(entry.id) : deleteJournalEntry(entry.id)).catch((err) => setError(err.message));
    refresh();
  }

  return (
    <main data-wide className="flex flex-col pb-24">
      <BottomNav active="/journal" />
      {/* On a computer: the desk card (or the entry you're writing) on the left, your entries on the right. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start lg:gap-6">
      <div className="flex flex-col">
      <h1 className="font-serif text-[31px] leading-tight">{t("Journal")}</h1>

      {/* A warm desk to write at: the invitation to write comes first. */}
      {writing === false && (
        <>
          <section className="relative mt-3 min-h-[156px] overflow-hidden rounded-[20px] bg-talk p-4 text-white">
            <DeskArt />
            <div className="relative flex max-w-[185px] flex-col gap-1">
              <span className="text-xs text-talksub">
                {entries === null
                  ? "\u00a0"
                  : entries.length === 0
                    ? t("Your first entry is waiting")
                    : `${t(entries.length === 1 ? "1 entry" : "{n} entries", { n: entries.length })}${
                        weekDays ? ` · ${t(weekDays === 1 ? "wrote 1 day this week" : "wrote {n} days this week", { n: weekDays })}` : ""
                      }`}
              </span>
              <span className="font-serif text-[21px] leading-tight">{t("What's on your heart today?")}</span>
              <button onClick={() => setWriting("")} className="mt-2 min-h-11 self-start rounded-xl bg-white px-4 text-sm font-bold text-talk">
                {t("Write an entry")}
              </button>
            </div>
          </section>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {PROMPTS.map(([p, style]) => (
              <button key={p} onClick={() => setWriting(t(p))} className={`tap min-h-8 rounded-full px-3 text-xs font-semibold ${style}`}>
                {t(p)}
              </button>
            ))}
          </div>

          {/* Your writing this week and the ayat you wrote about (on a computer, the left column). */}
          <section className="mt-3 flex flex-col gap-2 rounded-[20px] bg-journaltint p-4">
            <span className="font-serif text-[17px] text-talk">{t("Your writing this week")}</span>
            <span className="grid grid-cols-7 gap-1.5">
              {week.map((d, i) => (
                <span key={d.key} className="flex flex-col items-center gap-1 text-[10px] text-talk/70">
                  {new Date(d.at).toLocaleDateString(ar ? "ar" : "en", { weekday: ar ? "short" : "narrow" })}
                  <span
                    className={`h-7 w-full rounded-md ${d.on ? "bg-talk" : i === 6 ? "border-[1.5px] border-dashed border-talk/60 bg-card" : "bg-card"}`}
                  />
                </span>
              ))}
            </span>
          </section>

          {entries?.length > 0 && (
            <section className="mt-3 flex flex-col gap-2 rounded-[20px] border border-paperline bg-paper p-4">
              <span className="font-serif text-[17px] text-talk">{t("Ayat you wrote about")}</span>
              {ayat.length > 0 ? (
                <span className="flex flex-wrap gap-1.5">
                  {ayat.map((k) => (
                    <button
                      key={k}
                      onClick={() => setQuery(query === k ? "" : k)}
                      aria-pressed={query === k}
                      className={`tap min-h-8 rounded-full px-3 text-xs font-bold ${query === k ? "bg-talk text-white" : "border border-journaltint bg-card text-talk"}`}
                    >
                      {k}
                    </button>
                  ))}
                </span>
              ) : (
                <span className="text-xs text-talk/70">{t("Tap Reflect while reading to write about an ayah.")}</span>
              )}
              <span className="mt-1 flex gap-4 text-xs text-talk/80">
                <span><b>{counts.shared}</b> {t("shared")}</span>
                <span><b>{counts.private}</b> {t("private")}</span>
                <span><b>{counts.free}</b> {counts.free === 1 ? t("free note") : t("free notes")}</span>
              </span>
            </section>
          )}
        </>
      )}

      {writing !== false && (
        <NewEntry
          startTitle={writing}
          surahs={surahs}
          circleId={circleId}
          onCancel={() => setWriting(false)}
          onSaved={() => {
            setWriting(false);
            refresh();
          }}
        />
      )}

      </div>
      <div className="flex flex-col lg:pt-[46px]">
      <label className="mt-3.5 flex items-center gap-2.5 rounded-[18px] border border-line bg-card px-3.5 text-subtle">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
        <span className="sr-only">{t("Search your journal")}</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("Search your journal")}
          className="min-h-[46px] flex-grow bg-transparent text-[15px] text-ink outline-none"
        />
      </label>

      <div className="mt-3 flex gap-2">
        {FILTERS.map(([value, label]) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={`tap min-h-9 rounded-full px-3.5 text-[13px] ${
              filter === value ? "bg-talk font-bold text-white" : "bg-journaltint font-semibold text-talk"
            }`}
          >
            {t(label)}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-3 text-sm text-coral">{t(error)}</p>}

      <div className="mt-3 flex flex-col gap-2.5">
        {entries === null ? (
          <p className="text-sm text-muted">{t("Loading…")}</p>
        ) : shown.length === 0 ? (
          <p className="rounded-[18px] border border-dashed border-line p-5 text-center text-sm text-muted">
            {entries.length === 0
              ? t("Nothing here yet. Write a note, or tap Reflect while reading and choose Just me.")
              : t("No entries match.")}
          </p>
        ) : (
          shown.map((e) => (
            // Warm paper cards: a rose edge when shared with the circle, indigo when private.
            <article
              key={`${e.kind}-${e.id}`}
              className={`flex flex-col gap-1.5 rounded-[18px] border border-s-[5px] border-paperline bg-paper px-4 py-3.5 ${
                e.kind === "reflection" ? "border-s-lapis" : "border-s-talk"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-everyonesub">{formatDate(e.created_at, t, ar)}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    e.kind === "reflection" ? "bg-lapissoft text-lapisink" : "bg-journaltint text-talk"
                  }`}
                >
                  {e.verse_key ?? t("Free note")} · {e.kind === "reflection" ? t("Shared") : t("Private")}
                </span>
              </div>
              {e.title && <span dir="auto" className="text-base font-bold">{e.title}</span>}
              {e.verse_key && <LinkedAyah verseKey={e.verse_key} compact />}
              <p dir="auto" className="whitespace-pre-line text-[14px] leading-relaxed text-ink">{e.body}</p>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-subtle">{e.kind === "reflection" ? t("Shared with circle · in Circle talk") : t("Private")}</span>
                <button onClick={() => remove(e)} className="tap min-h-9 px-2 text-[11px] font-semibold text-muted underline">
                  {t("Delete")}
                </button>
              </div>
            </article>
          ))
        )}
      </div>
      </div>
      </div>
    </main>
  );
}

function NewEntry({ startTitle = "", surahs, circleId, onCancel, onSaved }) {
  const [title, setTitle] = useState(startTitle);
  const [body, setBody] = useState("");
  const [surah, setSurah] = useState("");
  const [ayah, setAyah] = useState("1");
  const verseKey = surah ? `${surah}:${ayah}` : "";
  const [shared, setShared] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const { t, ar } = useT();

  async function save(e) {
    e.preventDefault();
    if (!body.trim()) return setError(t("Write something first."));
    setBusy(true);
    try {
      if (shared && circleId) await postReflection(circleId, verseKey || null, body, title);
      else await saveJournalEntry({ verseKey: verseKey || null, title: title.trim() || null, body, visibility: "private" });
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="mt-3.5 flex flex-col gap-2.5 rounded-[18px] border border-paperline bg-paper p-4">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={80}
        placeholder={t("Title (optional)")}
        aria-label={t("Title")}
        className="min-h-11 border-b border-paperline bg-transparent font-serif text-lg outline-none"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={6}
        maxLength={4000}
        autoFocus
        placeholder={t("What's on your heart today?")}
        aria-label={t("Entry")}
        className="resize-none bg-transparent text-[15px] leading-[28px] outline-none [background-image:linear-gradient(transparent_27px,var(--paperline)_28px)] [background-size:100%_28px]"
      />
      <div className="flex flex-col gap-2">
        <span className="text-sm text-muted">{t("Link to an ayah")}</span>
        <div className="flex gap-2">
          <select
            value={surah}
            onChange={(e) => {
              setSurah(e.target.value);
              setAyah("1");
            }}
            aria-label={t("Surah")}
            className="min-h-10 min-w-0 flex-grow rounded-xl border border-line bg-sand px-3 text-sm"
          >
            <option value="">{t("None (free note)")}</option>
            {surahs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id}. {ar ? s.arabic : s.name}
              </option>
            ))}
          </select>
          {surah && (
            <select
              value={ayah}
              onChange={(e) => setAyah(e.target.value)}
              aria-label={t("Ayah")}
              className="min-h-10 w-24 rounded-xl border border-line bg-sand px-3 text-sm"
            >
              {Array.from({ length: surahs[surah - 1].count }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {t("Ayah {n}", { n: i + 1 })}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
      {verseKey && <LinkedAyah verseKey={verseKey} />}
      {circleId && (
        <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
          <input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} className="h-5 w-5 accent-teal" />
          {t("Share with my circle (shows in Circle talk)")}
        </label>
      )}
      {error && <p role="alert" className="text-sm text-coral">{t(error)}</p>}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onCancel} className="min-h-11 rounded-xl border border-line font-bold text-teal">
          {t("Cancel")}
        </button>
        <button disabled={busy} className="min-h-11 rounded-xl bg-teal font-bold text-white disabled:opacity-60">
          {busy ? t("Saving…") : t("Save")}
        </button>
      </div>
    </form>
  );
}

function formatDate(iso, t, ar) {
  const d = new Date(iso);
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) return t("Today");
  if (days === 1) return t("Yesterday");
  return d.toLocaleDateString(ar ? "ar" : undefined, { weekday: "short", month: "short", day: "numeric" });
}

// Fetch one ayah from our /api/verse route (which calls the Quran Foundation API). Each ayah is fetched once.
const verseCache = new Map();
function fetchVerse(key) {
  if (!verseCache.has(key)) {
    verseCache.set(
      key,
      fetch(`/api/verse?key=${key}`).then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
    );
    verseCache.get(key).catch(() => verseCache.delete(key));
  }
  return verseCache.get(key);
}

function LinkedAyah({ verseKey, compact = false }) {
  const [verse, setVerse] = useState(null);
  useEffect(() => {
    let live = true;
    fetchVerse(verseKey)
      .then((v) => live && setVerse(v))
      .catch(() => live && setVerse(null));
    return () => {
      live = false;
    };
  }, [verseKey]);
  if (!verse || verse.key !== verseKey) {
    return <div className="h-14 animate-pulse rounded-2xl bg-chip" aria-label={verseKey} />;
  }
  return <AyahPreview verse={verse} compact={compact} />;
}

function useArabic() {
  return useT().ar;
}

// The linked ayah: Arabic, translation and citation, all from the Quran Foundation API.
// In Arabic only the ayah and its key show (no English translation).
function AyahPreview({ verse, compact = false }) {
  const ar = useArabic();
  return (
    <div className="flex flex-col gap-1.5 rounded-b-2xl rounded-t-[40px] border border-paperline bg-card px-3.5 pb-3 pt-4">
      <p dir="rtl" lang="ar" className={`font-arabic text-right leading-[1.9] ${compact ? "text-lg" : "text-[22px]"}`}>
        {verse.arabic}
      </p>
      {!compact && !ar && <p className="text-[13px] leading-normal text-body">{verse.translation}</p>}
      <span className="text-[11px] text-subtle">
        {verse.key}
        {!ar && ` · ${verse.translationName}`}
      </span>
    </div>
  );
}
