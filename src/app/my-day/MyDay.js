"use client";

// My day: prayers, tahajjud and your du'a list. Private: saved only in this browser, never shown to the circle.

import { useEffect, useState } from "react";
import Link from "next/link";
import { READ_DAYS, useStored, useToday } from "@/lib/private";
import { PORTION } from "@/lib/portion";
import { DAY_PREFIX, GLASSES, PRAYERS, emptyDay } from "@/lib/day";
import BottomNav from "../BottomNav";
import PrivateNote from "./PrivateNote";

export default function MyDay() {
  const today = useToday();
  const [day, setDay] = useStored(today && DAY_PREFIX + today, emptyDay());
  const [duas, setDuas] = useStored("rufaqa:duas", []);
  const [newDua, setNewDua] = useState("");
  const [reading, setReading] = useState(null); // { spot, readToday }

  useEffect(() => {
    if (!today) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setReading({
      spot: localStorage.getItem(`rufaqa:spot:${PORTION.chapter}`),
      readToday: JSON.parse(localStorage.getItem(READ_DAYS) ?? "[]").includes(today),
    });
  }, [today]);

  const prayed = PRAYERS.filter((p) => day.prayers[p]).length;
  const togglePrayer = (p) => setDay({ ...day, prayers: { ...day.prayers, [p]: !day.prayers[p] } });
  const meals = Object.values(day.meals).filter(Boolean).length;

  function addDua(e) {
    e.preventDefault();
    if (!newDua.trim()) return;
    setDuas([...duas, { id: Date.now(), text: newDua.trim(), done: false }]);
    setNewDua("");
  }

  return (
    <main className="flex flex-col pb-24">
      <BottomNav active="/my-day" />
      <div className="flex flex-col gap-0.5">
        <span className="text-[13px] text-muted">
          {today ? new Date(today + "T12:00:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) : "\u00a0"}
        </span>
        <h1 className="font-serif text-[31px] leading-tight">My day</h1>
      </div>
      <PrivateNote>Private. Only you see this page, on this device.</PrivateNote>

      <ReadingCard reading={reading} />

      <Section title="Prayers" aside={prayed === 5 ? "All five, alhamdulillah" : `${prayed} of 5`}>
        <div className="grid grid-cols-5 gap-1.5">
          {PRAYERS.map((p) => {
            const on = !!day.prayers[p];
            return (
              <button
                key={p}
                onClick={() => togglePrayer(p)}
                aria-pressed={on}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-[14px] text-xs font-semibold ${
                  on ? "bg-teal text-white" : "border border-line bg-white text-ink"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-[22px] w-[22px] items-center justify-center rounded-full ${on ? "bg-white/20" : "border-[1.5px] border-[#C9BFAF]"}`}
                >
                  {on && (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  )}
                </span>
                {p}
              </button>
            );
          })}
        </div>
        {prayed === 0 && <p className="mt-2 text-xs text-[#6B7C80]">Tap a prayer once you&apos;ve prayed it.</p>}

        <button
          role="switch"
          aria-checked={day.tahajjud}
          onClick={() => setDay({ ...day, tahajjud: !day.tahajjud })}
          className="mt-2 flex min-h-[60px] items-center gap-3 rounded-[18px] border border-line bg-white px-4 text-left"
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0F5E63" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
          </svg>
          <span className="flex flex-grow flex-col gap-0.5">
            <span className="text-[15px] font-semibold">Tahajjud</span>
            <span className="text-xs text-muted">In the last third of the night</span>
          </span>
          <span aria-hidden="true" className={`relative h-7 w-12 flex-shrink-0 rounded-full transition-colors ${day.tahajjud ? "bg-teal" : "bg-[#E6DED2]"}`}>
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-[left] ${day.tahajjud ? "left-6" : "left-1"}`} />
          </span>
        </button>
      </Section>

      <Section title="My du'a list" aside={duas.length ? `${duas.filter((d) => d.done).length} of ${duas.length} made today` : null}>
        <div className="flex flex-col rounded-[18px] border border-line bg-white px-3.5">
          {duas.map((d) => (
            <div key={d.id} className="flex min-h-[52px] items-center gap-3 border-b border-[#F0EAE0]">
              <input
                type="checkbox"
                checked={d.done}
                onChange={() => setDuas(duas.map((x) => (x.id === d.id ? { ...x, done: !x.done } : x)))}
                aria-label={d.text}
                className="m-0 h-5 w-5 flex-shrink-0 accent-teal"
              />
              <span className={`flex-grow text-sm ${d.done ? "text-muted line-through decoration-line" : ""}`}>{d.text}</span>
              <button
                onClick={() => setDuas(duas.filter((x) => x.id !== d.id))}
                aria-label={`Remove: ${d.text}`}
                className="flex h-9 w-9 items-center justify-center text-[#6B7C80]"
              >
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
          ))}
          <form onSubmit={addDua} className="flex min-h-[52px] items-center gap-2">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0F5E63" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
            <input
              value={newDua}
              onChange={(e) => setNewDua(e.target.value)}
              maxLength={120}
              placeholder={duas.length ? "Add another du'a" : "Add a du'a to remember"}
              aria-label="New du'a"
              className="min-h-10 flex-grow bg-transparent text-sm outline-none placeholder:text-[#8A9A9D]"
            />
            {newDua.trim() && <button className="min-h-9 rounded-full bg-teal px-4 text-sm font-bold text-white">Add</button>}
          </form>
        </div>
      </Section>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <Link href="/iftar-to-suhoor" className="flex min-h-[96px] flex-col justify-between rounded-[18px] border border-[#CFE4EF] bg-[#EEF6FA] p-3.5 text-[#24485A]">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
          </svg>
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-bold">Iftar to suhoor</span>
            <span className="text-xs">{day.water} of {GLASSES} glasses · {meals} of 4 habits</span>
          </span>
        </Link>
        <Link href="/me" className="flex min-h-[96px] flex-col justify-between rounded-[18px] border border-line bg-white p-3.5">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0F5E63" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="4" width="6" height="6" rx="1.5" /><rect x="14" y="4" width="6" height="6" rx="1.5" /><rect x="4" y="14" width="6" height="6" rx="1.5" /><rect x="14" y="14" width="6" height="6" rx="1.5" />
          </svg>
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-bold">Your progress</span>
            <span className="text-xs text-muted">Last 30 days</span>
          </span>
        </Link>
      </div>
    </main>
  );
}

function Section({ title, aside, children }) {
  return (
    <section className="mt-5 flex flex-col">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-serif text-xl">{title}</h2>
        {aside && <span className="text-xs text-muted">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

// Today's Quran reading, so My day starts with the portion.
function ReadingCard({ reading }) {
  const total = PORTION.to - PORTION.from + 1;
  const done = reading?.spot ? Number(reading.spot.split(":")[1]) - PORTION.from + 1 : 0;
  const finished = done >= total;
  return (
    <Link href="/read" className="mt-4 flex items-center gap-3.5 rounded-[18px] bg-teal p-4 text-white">
      <svg aria-hidden="true" width="44" height="44" viewBox="0 0 44 44" className="flex-shrink-0">
        <circle cx="22" cy="22" r="18" fill="none" stroke="#2A7A7E" strokeWidth="5" />
        <circle
          cx="22" cy="22" r="18" fill="none" stroke="#E9B44C" strokeWidth="5" strokeLinecap="round"
          strokeDasharray={`${(done / total) * 113.1} 113.1`} transform="rotate(-90 22 22)"
        />
      </svg>
      <span className="flex flex-grow flex-col gap-0.5">
        <span className="text-[15px] font-bold">
          {finished ? "Today's portion is done" : done ? `Continue at ${PORTION.chapter}:${PORTION.from + done}` : "Start today's portion"}
        </span>
        <span className="text-xs text-[#D7ECE9]">
          Al-Mulk {PORTION.chapter}:{PORTION.from}–{PORTION.to} · {done} of {total} ayat
        </span>
      </span>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
    </Link>
  );
}
