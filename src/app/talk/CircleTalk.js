"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import BottomNav from "../BottomNav";
import { getCurrentCircleId, loadReflections, postReflection } from "@/lib/circle";
import { useMyJuz } from "@/lib/useMyJuz";
import ReflectionCard from "../ReflectionCard";

export default function CircleTalk() {
  const [circleId, setCircleId] = useState(undefined);
  const mine = useMyJuz();
  const [items, setItems] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setCircleId(getCurrentCircleId());
  }, []);

  const refresh = useCallback(() => {
    if (!circleId) return;
    loadReflections(circleId)
      .then(setItems)
      .catch((err) => setError(err.message));
  }, [circleId]);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 30_000);
    return () => clearInterval(timer);
  }, [refresh]);

  async function share(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      await postReflection(circleId, null, text);
      setText("");
      refresh();
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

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
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-teal"
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </Link>
      <div className="mt-3 flex flex-col gap-0.5">
        <span className="text-[13px] text-muted">
          {mine ? `${mine.circleName} · Juz ${mine.juz}` : "\u00a0"}
        </span>
        <h1 className="font-serif text-[31px] leading-tight">Circle talk</h1>
      </div>

      <form onSubmit={share} className="mt-3.5 flex items-center gap-2.5 rounded-[18px] border border-line bg-white py-1.5 pl-4 pr-1.5">
        <label htmlFor="share" className="sr-only">Share what you learned</label>
        <input
          id="share"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          placeholder="What did you learn today?"
          className="min-h-11 flex-grow bg-transparent text-[15px] outline-none"
        />
        <button disabled={busy || !text.trim()} className="min-h-11 rounded-full bg-teal px-4 text-sm font-bold text-white disabled:opacity-50">
          Share
        </button>
      </form>
      <p className="mt-2 text-xs text-[#6B7C80]">
        To reflect on one ayah, tap <span className="font-semibold">Reflect</span> while reading.
      </p>

      {error && <p role="alert" className="mt-3 text-sm text-coral">{error}</p>}

      <div className="mt-3.5 flex flex-col gap-2.5">
        {items === null ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : items.length === 0 ? (
          <p className="rounded-[18px] border border-dashed border-line p-5 text-center text-sm text-muted">
            No reflections yet. Be the first to share what stayed with you.
          </p>
        ) : (
          items.map((r) => <ReflectionCard key={r.id} r={r} onChange={refresh} />)
        )}
      </div>
    </main>
  );
}
