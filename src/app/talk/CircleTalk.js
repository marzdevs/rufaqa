"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import BottomNav from "../BottomNav";
import { getCurrentCircleId, loadReflections, postReflection } from "@/lib/circle";
import { useMyJuz } from "@/lib/useMyJuz";
import ReflectionCard from "../ReflectionCard";
import { WindowArt } from "../CardArt";
import { useT } from "@/lib/lang";

export default function CircleTalk() {
  const [circleId, setCircleId] = useState(undefined);
  const mine = useMyJuz();
  const [items, setItems] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const { t } = useT();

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
      {/* The deep indigo Circle talk card from Circle home, with its night window, holding the share box. */}
      <section className="relative mt-3 overflow-hidden rounded-[20px] bg-talk p-4 text-white">
        <div aria-hidden="true" className="absolute end-0 top-0 h-[150px] w-[140px] rtl:-scale-x-100">
          <WindowArt />
        </div>
        <div className="relative flex max-w-[180px] flex-col gap-0.5">
          <span className="text-xs text-talksub">{mine ? `${mine.circleName} · ${t("Juz {n}", { n: mine.juz })}` : "\u00a0"}</span>
          <h1 className="font-serif text-[27px] leading-tight">{t("Circle talk")}</h1>
          <span className="text-xs text-talksub">
            {items?.length ? t(items.length === 1 ? "1 reflection from your circle" : "{n} reflections from your circle", { n: items.length }) : t("Share what stayed with you")}
          </span>
        </div>
        <form onSubmit={share} className="relative mt-[74px] flex items-center gap-2 rounded-2xl bg-white py-1.5 ps-3.5 pe-1.5 text-ink">
          <label htmlFor="share" className="sr-only">{t("Share what you learned")}</label>
          <input
            id="share"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={1000}
            placeholder={t("What did you learn today?")}
            className="min-h-11 min-w-0 flex-grow bg-transparent text-[15px] outline-none"
          />
          <button disabled={busy || !text.trim()} className="min-h-11 rounded-xl bg-talk px-4 text-sm font-bold text-white disabled:opacity-50">
            {t("Share")}
          </button>
        </form>
        <p className="relative mt-2 text-xs text-talksub">
          {t("To reflect on one ayah, tap Reflect while reading.")}
        </p>
      </section>

      {error && <p role="alert" className="mt-3 text-sm text-coral">{error}</p>}

      <div className="mt-3.5 flex flex-col gap-2.5">
        {items === null ? (
          <p className="text-sm text-muted">{t("Loading…")}</p>
        ) : items.length === 0 ? (
          <p className="rounded-[18px] border border-dashed border-line p-5 text-center text-sm text-muted">
            {t("No reflections yet. Be the first to share what stayed with you.")}
          </p>
        ) : (
          items.map((r) => <ReflectionCard key={r.id} r={r} onChange={refresh} />)
        )}
      </div>
    </main>
  );
}
