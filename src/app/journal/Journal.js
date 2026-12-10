"use client";

// Your journal: notes linked to an ayah or free notes. Private by default; you can share one with your circle.
// "Just me" reflections from the reader land here too.

import { useCallback, useEffect, useMemo, useState } from "react";
import { deleteJournalEntry, getCurrentCircleId, loadMyJournal, saveJournalEntry } from "@/lib/circle";
import { PORTION } from "@/lib/portion";
import BottomNav from "../BottomNav";

const FILTERS = [
  ["all", "All"],
  ["verse", "From verses"],
  ["free", "Free notes"],
];

export default function Journal() {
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

  async function remove(id) {
    if (!confirm("Delete this journal entry? This can't be undone.")) return;
    await deleteJournalEntry(id).catch((err) => setError(err.message));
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
            <article key={e.id} className="flex flex-col gap-1.5 rounded-[18px] border border-line bg-white px-4 py-3.5">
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
              <p className="whitespace-pre-line text-[13px] leading-normal text-[#2E4B52]">{e.body}</p>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#6B7C80]">{e.visibility === "circle" ? "Shared with circle" : "Private"}</span>
                <button onClick={() => remove(e.id)} className="min-h-9 px-2 text-[11px] font-semibold text-muted underline">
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

function NewEntry({ circleId, onCancel, onSaved }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [verseKey, setVerseKey] = useState("");
  const [shared, setShared] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const ayat = Array.from({ length: PORTION.to - PORTION.from + 1 }, (_, i) => `${PORTION.chapter}:${PORTION.from + i}`);

  async function save(e) {
    e.preventDefault();
    if (!body.trim()) return setError("Write something first.");
    setBusy(true);
    try {
      await saveJournalEntry({
        circleId,
        verseKey: verseKey || null,
        title: title.trim() || null,
        body,
        visibility: shared && circleId ? "circle" : "private",
      });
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
      <label className="flex items-center justify-between gap-2 text-sm">
        <span className="text-muted">Link to an ayah</span>
        <select
          value={verseKey}
          onChange={(e) => setVerseKey(e.target.value)}
          className="min-h-10 rounded-full border border-line bg-sand px-3 text-sm"
        >
          <option value="">None (free note)</option>
          {ayat.map((k) => (
            <option key={k} value={k}>
              Al-Mulk {k}
            </option>
          ))}
        </select>
      </label>
      {circleId && (
        <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
          <input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} className="h-5 w-5 accent-teal" />
          Share this entry with my circle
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
