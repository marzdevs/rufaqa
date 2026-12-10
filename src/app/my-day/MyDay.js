"use client";

// My day: prayers, tahajjud and your du'a list. Private: saved only in this browser, never shown to the circle.

import { useState } from "react";
import Link from "next/link";
import { useStored, useToday } from "@/lib/private";
import { DAY_PREFIX, GLASSES, PRAYERS, emptyDay } from "@/lib/day";
import BottomNav from "../BottomNav";
import PrivateNote from "./PrivateNote";

export default function MyDay() {
  const today = useToday();
  const [day, setDay] = useStored(today && DAY_PREFIX + today, emptyDay());
  const [duas, setDuas] = useStored("rufaqa:duas", []);
  const [newDua, setNewDua] = useState("");
  const [adding, setAdding] = useState(false);

  const prayed = PRAYERS.filter((p) => day.prayers[p]).length;
  const togglePrayer = (p) => setDay({ ...day, prayers: { ...day.prayers, [p]: !day.prayers[p] } });

  function addDua(e) {
    e.preventDefault();
    if (!newDua.trim()) return;
    setDuas([...duas, { id: Date.now(), text: newDua.trim(), done: false }]);
    setNewDua("");
    setAdding(false);
  }

  return (
    <main className="flex flex-col pb-24">
      <BottomNav active="/my-day" />
      <div className="flex flex-col gap-0.5">
        <span className="text-[13px] text-muted">{today ? new Date(today + "T12:00:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) : "\u00a0"}</span>
        <h1 className="font-serif text-[31px] leading-tight">My day</h1>
      </div>
      <PrivateNote>Private. Only you see this page, on this device.</PrivateNote>

      <div className="mt-4 flex items-baseline justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">Prayers</span>
        <span className="text-xs text-muted">{prayed} of 5</span>
      </div>
      <div className="mt-2 grid grid-cols-5 gap-1.5">
        {PRAYERS.map((p) => {
          const on = !!day.prayers[p];
          return (
            <button
              key={p}
              onClick={() => togglePrayer(p)}
              aria-pressed={on}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-[14px] text-xs font-semibold ${
                on ? "bg-teal text-white" : "border border-line bg-white text-muted"
              }`}
            >
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                {on ? <path d="M5 12l5 5L20 7" /> : <circle cx="12" cy="12" r="1.5" fill="currentColor" />}
              </svg>
              {p}
            </button>
          );
        })}
      </div>

      <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 rounded-[18px] border border-line bg-white px-4 py-3.5">
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] font-semibold">Tahajjud</span>
          <span className="text-xs text-muted">In the last third of the night</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={day.tahajjud}
          onChange={(e) => setDay({ ...day, tahajjud: e.target.checked })}
          className="m-0 h-[22px] w-[22px] accent-teal"
        />
      </label>

      <div className="mt-4 flex items-baseline justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">My du&apos;a list</span>
        {!adding && (
          <button onClick={() => setAdding(true)} className="min-h-9 px-1 text-[13px] font-semibold text-teal">
            Add
          </button>
        )}
      </div>
      <div className="mt-2 flex flex-col rounded-[18px] border border-line bg-white px-3.5 py-1">
        {duas.length === 0 && !adding && <p className="py-3.5 text-sm text-muted">Keep the du&apos;as you want to remember here.</p>}
        {duas.map((d) => (
          <div key={d.id} className="flex min-h-[52px] items-center gap-3 border-b border-[#F0EAE0] last:border-b-0">
            <input
              type="checkbox"
              checked={d.done}
              onChange={() => setDuas(duas.map((x) => (x.id === d.id ? { ...x, done: !x.done } : x)))}
              aria-label={d.text}
              className="m-0 h-5 w-5 flex-shrink-0 accent-teal"
            />
            <span className={`flex-grow text-sm ${d.done ? "text-muted" : ""}`}>{d.text}</span>
            <button
              onClick={() => setDuas(duas.filter((x) => x.id !== d.id))}
              aria-label={`Remove: ${d.text}`}
              className="flex h-9 w-9 items-center justify-center text-[#6B7C80]"
            >
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        ))}
        {adding && (
          <form onSubmit={addDua} className="flex items-center gap-2 py-2">
            <input
              value={newDua}
              onChange={(e) => setNewDua(e.target.value)}
              autoFocus
              maxLength={120}
              placeholder="e.g. For my parents' health"
              aria-label="New du'a"
              className="min-h-10 flex-grow text-sm outline-none"
            />
            <button className="min-h-10 rounded-full bg-teal px-4 text-sm font-bold text-white">Save</button>
          </form>
        )}
      </div>

      <Link
        href="/iftar-to-suhoor"
        className="mt-3 flex items-center justify-between rounded-2xl border border-[#CFE4EF] bg-[#EEF6FA] px-3.5 py-3 text-[#24485A]"
      >
        <span className="flex flex-col gap-0.5">
          <span className="text-sm font-bold">Iftar to suhoor</span>
          <span className="text-xs">
            {day.water} of {GLASSES} glasses · {Object.values(day.meals).filter(Boolean).length} of 4 meal habits
          </span>
        </span>
        <span className="text-[13px] font-bold text-teal">Open</span>
      </Link>

      <Link href="/me" className="mt-3 flex min-h-12 items-center justify-between rounded-2xl border border-line bg-white px-3.5">
        <span className="text-sm font-bold">Your progress</span>
        <span className="text-xs text-muted">Days read, prayers, reflections</span>
      </Link>
    </main>
  );
}
