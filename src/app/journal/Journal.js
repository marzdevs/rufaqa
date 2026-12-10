"use client";

// Your journal: notes linked to an ayah or free notes. Private by default.
// "Share with my circle" posts the note as a circle reflection (Circle talk, pinned to its ayah),
// and it stays listed here as "Shared with circle". Reflections from the reader show here too.

import { useCallback, useEffect, useMemo, useState } from "react";
import { deleteJournalEntry, deleteReflection, getCurrentCircleId, loadMyJournal, postReflection, saveJournalEntry } from "@/lib/circle";
import BottomNav from "../BottomNav";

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
  const [writing, setWriting] = useState(false);
  const [circleId, setCircleId] = useState(null);

  const refresh = useCallback(() => {
    loadMyJournal()
      .then(setEntries)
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

  async function remove(entry) {
    const msg = entry.kind === "reflection"
      ? "Delete this reflection? Your circle won't see it anymore."
      : "Delete this journal entry? This can't be undone.";
    if (!confirm(msg)) return;
    await (entry.kind === "reflection" ? deleteReflection(entry.id) : deleteJournalEntry(entry.id)).catch((err) => setError(err.message));
    refresh();
  }

  return (
    <main className="flex flex-col pb-24">
      <BottomNav active="/journal" />
      <div className="flex items-end justify-between">
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] text-muted">
            {entries === null ? " " : `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`}
          </span>
          <h1 className="font-serif text-[31px] leading-tight">Journal</h1>
        </div>
        {!writing && (
          <button onClick={() => setWriting(true)} className="min-h-11 rounded-full bg-coral px-4 text-sm font-bold text-white">
            New entry
          </button>
        )}
      </div>

      {writing && (
        <NewEntry
          surahs={surahs}
          circleId={circleId}
          onCancel={() => setWriting(false)}
          onSaved={() => {
            setWriting(false);
            refresh();
          }}
        />
      )}

      <label className="mt-3.5 flex items-center gap-2.5 rounded-[18px] border border-line bg-white px-3.5 text-[#6B7C80]">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
        <span className="sr-only">Search your journal</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your journal"
          className="min-h-[46px] flex-grow bg-transparent text-[15px] text-ink outline-none"
        />
      </label>

      <div className="mt-3 flex gap-2">
        {FILTERS.map(([value, label]) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={`min-h-9 rounded-full px-3.5 text-[13px] ${
              filter === value ? "bg-ink font-bold text-white" : "border border-line bg-white font-semibold"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-3 text-sm text-coral">{error}</p>}

      <div className="mt-3 flex flex-col gap-2.5">
        {entries === null ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : shown.length === 0 ? (
          <p className="rounded-[18px] border border-dashed border-line p-5 text-center text-sm text-muted">
            {entries.length === 0
              ? "Nothing here yet. Write a note, or tap Reflect while reading and choose Just me."
              : "No entries match."}
          </p>
        ) : (
          shown.map((e) => (
            <article key={`${e.kind}-${e.id}`} className="flex flex-col gap-1.5 rounded-[18px] border border-line bg-white px-4 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#6B7C80]">{formatDate(e.created_at)}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    e.verse_key ? "bg-[#E3F0EE] text-teal" : "bg-[#FDF1EC] text-[#B4523A]"
                  }`}
                >
                  {e.verse_key ?? "Free note"}
                </span>
              </div>
              {e.title && <span className="text-base font-bold">{e.title}</span>}
              {e.verse_key && <LinkedAyah verseKey={e.verse_key} compact />}
              <p className="whitespace-pre-line text-[13px] leading-normal text-[#2E4B52]">{e.body}</p>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#6B7C80]">{e.kind === "reflection" ? "Shared with circle · in Circle talk" : "Private"}</span>
                <button onClick={() => remove(e)} className="min-h-9 px-2 text-[11px] font-semibold text-muted underline">
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </main>
  );
}

function NewEntry({ surahs, circleId, onCancel, onSaved }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [surah, setSurah] = useState("");
  const [ayah, setAyah] = useState("1");
  const verseKey = surah ? `${surah}:${ayah}` : "";
  const [shared, setShared] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function save(e) {
    e.preventDefault();
    if (!body.trim()) return setError("Write something first.");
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
    <form onSubmit={save} className="mt-3.5 flex flex-col gap-2.5 rounded-[18px] border border-teal bg-white p-4">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={80}
        placeholder="Title (optional)"
        aria-label="Title"
        className="min-h-11 border-b border-[#F0EAE0] text-base font-bold outline-none"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={4}
        maxLength={4000}
        autoFocus
        placeholder="What's on your heart today?"
        aria-label="Entry"
        className="resize-none text-[15px] leading-normal outline-none"
      />
      <div className="flex flex-col gap-2">
        <span className="text-sm text-muted">Link to an ayah</span>
        <div className="flex gap-2">
          <select
            value={surah}
            onChange={(e) => {
              setSurah(e.target.value);
              setAyah("1");
            }}
            aria-label="Surah"
            className="min-h-10 min-w-0 flex-grow rounded-full border border-line bg-sand px-3 text-sm"
          >
            <option value="">None (free note)</option>
            {surahs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id}. {s.name}
              </option>
            ))}
          </select>
          {surah && (
            <select
              value={ayah}
              onChange={(e) => setAyah(e.target.value)}
              aria-label="Ayah"
              className="min-h-10 w-24 rounded-full border border-line bg-sand px-3 text-sm"
            >
              {Array.from({ length: surahs[surah - 1].count }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  Ayah {i + 1}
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
          Share with my circle (shows in Circle talk)
        </label>
      )}
      {error && <p role="alert" className="text-sm text-coral">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onCancel} className="min-h-11 rounded-full border border-line font-bold text-teal">
          Cancel
        </button>
        <button disabled={busy} className="min-h-11 rounded-full bg-teal font-bold text-white disabled:opacity-60">
          {busy ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}

function formatDate(iso) {
  const d = new Date(iso);
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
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
    return <div className="h-14 animate-pulse rounded-2xl bg-[#F4EFE7]" aria-label={`Loading ${verseKey}`} />;
  }
  return <AyahPreview verse={verse} compact={compact} />;
}

// The linked ayah: Arabic, translation and citation, all from the Quran Foundation API.
function AyahPreview({ verse, compact = false }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl bg-[#F4EFE7] px-3.5 py-3">
      <p dir="rtl" lang="ar" className={`font-arabic text-right leading-[1.9] ${compact ? "text-lg" : "text-[22px]"}`}>
        {verse.arabic}
      </p>
      {!compact && <p className="text-[13px] leading-normal text-[#2E4B52]">{verse.translation}</p>}
      <span className="text-[11px] text-[#6B7C80]">
        {verse.key} · {verse.translationName}
      </span>
    </div>
  );
}
