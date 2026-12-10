"use client";

// Circle home: today's portion, the shared reading track, and where everyone is.
// Refreshes every 20 seconds so "Reading now" stays live.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import BottomNav from "./BottomNav";
import { CIRCLE_GONE, loadCircle, loadReflections, leaveCurrentCircle, timeAgo } from "@/lib/circle";
import { PORTION } from "@/lib/portion";

const STATUS_STYLE = {
  Finished: "bg-[#E3F0EE] text-teal",
  "Reading now": "bg-[#DDF3E8] text-[#16754B]",
  Reading: "bg-[#FBF0D9] text-[#8A5D0E]",
  "Not started": "bg-[#F1ECE4] text-muted",
};

export default function CircleHome({ circleId, onLeave }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [talkCount, setTalkCount] = useState(null);

  const refresh = useCallback(() => {
    loadCircle(circleId)
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((err) => {
        // Circle deleted or no longer yours: go back to the welcome screen instead of showing an error.
        if (err.message === CIRCLE_GONE) {
          leaveCurrentCircle();
          onLeave();
        } else setError(err.message);
      });
    loadReflections(circleId)
      .then((r) => setTalkCount(r.length))
      .catch(() => {});
  }, [circleId, onLeave]);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 20_000);
    return () => clearInterval(timer);
  }, [refresh]);

  function leave() {
    leaveCurrentCircle();
    onLeave();
  }

  async function invite() {
    const link = `${window.location.origin}/?join=${data.circle.invite_code}`;
    const text = `Read Al-Mulk with me on Rufaqa. Code ${data.circle.invite_code}: ${link}`;
    if (navigator.share) {
      navigator.share({ title: "Join my Rufaqa circle", text, url: link }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  if (error) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-coral">
          Couldn&apos;t load your circle: {error}
        </p>
        <button onClick={leave} className="min-h-11 rounded-full border border-line font-bold text-teal">
          Back to start
        </button>
      </div>
    );
  }
  if (!data) return <p className="text-sm text-muted">Loading your circle…</p>;

  const { circle, members } = data;
  const me = members.find((m) => m.isMe);
  const readingNow = members.filter((m) => m.status === "Reading now" && !m.isMe);
  const myNext =
    !me?.verseKey ? `${PORTION.chapter}:${PORTION.from}` : me.done < me.total ? nextKey(me.verseKey) : null;
  const firstKey = `${PORTION.chapter}:${PORTION.from}`;
  const midKey = `${PORTION.chapter}:${Math.round((PORTION.from + PORTION.to) / 2)}`;
  const lastKey = `${PORTION.chapter}:${PORTION.to}`;

  return (
    <main className="flex flex-col pb-24">
      <BottomNav active="/" />
      <div className="flex items-center justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex">
            {members.slice(0, 3).map((m, i) => (
              <Avatar key={m.id} m={m} size={30} className={`border-2 border-sand ${i ? "-ml-2" : ""}`} />
            ))}
            {members.length > 3 && (
              <span className="-ml-2 flex h-[30px] w-[30px] items-center justify-center rounded-full border-2 border-sand bg-line text-[10px] font-bold">
                +{members.length - 3}
              </span>
            )}
          </div>
          <span className="truncate text-[13px] text-muted">{circle.name}</span>
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          <button onClick={invite} className="min-h-10 rounded-full border border-line bg-white px-3.5 text-[13px] font-bold text-teal">
            {copied ? "Copied" : "Invite"}
          </button>
          {me && (
            <Link
              href="/me"
              aria-label="Your profile and progress"
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white text-sm font-bold shadow-[0_0_0_1px_#E6DED2]"
              style={{ background: me.color }}
            >
              {me.initial}
            </Link>
          )}
        </div>
      </div>

      <h1 className="mt-2.5 font-serif text-[31px] leading-tight">Today together</h1>

      <section className="mt-3 flex flex-col gap-3.5 rounded-[22px] bg-teal px-[18px] pb-4 pt-[18px] text-white">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-[#BFE0DC]">Today&apos;s portion</span>
          <span className="text-[21px] font-bold">
            Al-Mulk {PORTION.chapter}:{PORTION.from}–{PORTION.to}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <Track members={members} />
          <div className="flex justify-between text-[11px] text-[#BFE0DC]">
            <span>{firstKey}</span>
            <span>{midKey}</span>
            <span>{lastKey}</span>
          </div>
        </div>

        {myNext ? (
          <Link
            href="/read"
            className="flex min-h-[46px] items-center justify-center rounded-full bg-white text-[15px] font-bold text-teal"
          >
            {me?.verseKey ? `Continue from ${myNext}` : `Start at ${myNext}`}
          </Link>
        ) : (
          <div className="flex min-h-[46px] items-center justify-center rounded-full bg-[#2A7A7E] text-[15px] font-bold">
            You finished today&apos;s portion
          </div>
        )}
      </section>

      <Link
        href="/talk"
        className="mt-3 flex min-h-14 items-center justify-between rounded-[18px] border border-line bg-white px-4"
      >
        <span className="flex flex-col">
          <span className="text-sm font-bold">Circle talk</span>
          <span className="text-xs text-muted">
            {talkCount === null ? "Reflections from your circle" : talkCount === 0 ? "No reflections yet" : `${talkCount} ${talkCount === 1 ? "reflection" : "reflections"} from your circle`}
          </span>
        </span>
        <span aria-hidden="true" className="text-teal">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
        </span>
      </Link>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">Where everyone is</span>
        {readingNow.length > 0 && (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-teal">
            <span className="h-2 w-2 rounded-full bg-[#2FAF7A]" />
            {readingNow.map((m) => m.name).join(", ")} {readingNow.length > 1 ? "are" : "is"} reading now
          </span>
        )}
      </div>

      <ul className="mt-2 flex flex-col rounded-[18px] border border-line bg-white px-3.5 py-1">
        {members.map((m) => (
          <li key={m.id} className="flex min-h-[60px] items-center gap-3 border-b border-[#F0EAE0] last:border-b-0">
            <Avatar m={m} size={36} />
            <div className="flex min-w-0 flex-grow flex-col gap-0.5">
              <span className="text-sm font-semibold">
                {m.name}
                {m.isMe && " (you)"}
              </span>
              <span className="truncate text-xs text-muted">{whereText(m)}</span>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLE[m.status]}`}>{m.status}</span>
              <span className="text-[11px] text-[#6B7C80]">
                {m.done}/{m.total}
              </span>
            </div>
          </li>
        ))}
      </ul>

      {members.length === 1 && (
        <div className="mt-3 flex flex-col gap-2.5 rounded-[18px] border border-dashed border-teal/40 bg-[#EEF5F4] p-4">
          <p className="text-sm leading-snug text-[#2E4B52]">
            Reading together starts with one friend. Send them your invite and their spot appears on the track.
          </p>
          <button onClick={invite} className="min-h-11 rounded-full bg-teal text-sm font-bold text-white">
            {copied ? "Invite copied" : "Invite a friend"}
          </button>
        </div>
      )}

      <p className="mt-4 text-center text-xs text-[#6B7C80]">
        Invite code <span className="font-mono font-bold tracking-widest text-ink">{circle.invite_code}</span>
        {" · "}
        <button onClick={leave} className="underline">
          Switch circle
        </button>
      </p>
    </main>
  );
}

// Each member's initial sits at their spot on the portion.
function Track({ members }) {
  const me = members.find((m) => m.isMe);
  const pct = (m) => (m.done / m.total) * 100;
  const label = members
    .map((m) => `${m.name}: ${m.done === 0 ? "not started" : m.done === m.total ? "finished" : `at ${m.verseKey}`}`)
    .join(", ");

  return (
    <div role="img" aria-label={`Where each member stopped. ${label}`} className="relative mx-[13px] h-11">
      <div className="absolute inset-x-0 top-[30px] h-1.5 rounded-full bg-[#2A7A7E]" />
      <div className="absolute left-0 top-[30px] h-1.5 rounded-full bg-gold" style={{ width: `${me ? pct(me) : 0}%` }} />
      {spots(members).map(({ done, people }) => {
        // One avatar per spot: you first, then whoever is reading now. The rest become a "+2" badge.
        const lead = people.find((m) => m.isMe) ?? people.find((m) => m.status === "Reading now") ?? people[0];
        const extra = people.length - 1;
        return (
          <div
            key={done}
            className={`absolute top-0 -translate-x-1/2 ${lead.isMe ? "z-10" : ""}`}
            style={{ left: `${(done / lead.total) * 100}%` }}
          >
            <Avatar
              m={lead}
              size={26}
              className={`border-2 ${
                lead.status === "Reading now" ? "border-[#7CE0B0]" : lead.isMe ? "border-white" : "border-teal"
              }`}
            />
            {extra > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[9px] font-bold text-teal">
                +{extra}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// Group members who stopped at the same ayah.
function spots(members) {
  const byDone = new Map();
  for (const m of members) byDone.set(m.done, [...(byDone.get(m.done) ?? []), m]);
  return [...byDone].map(([done, people]) => ({ done, people }));
}

function Avatar({ m, size, className = "", style }) {
  return (
    <span
      aria-hidden="true"
      className={`flex flex-shrink-0 items-center justify-center rounded-full font-bold text-ink ${className}`}
      style={{ width: size, height: size, background: m.color, fontSize: size * 0.4, ...style }}
    >
      {m.initial}
    </span>
  );
}

function whereText(m) {
  if (!m.verseKey) return "Not started yet";
  if (m.status === "Finished") return `Finished ${m.verseKey} · ${timeAgo(m.updatedAt)}`;
  if (m.status === "Reading now") return `Reading now at ${m.verseKey}`;
  return `Stopped at ${m.verseKey} · ${timeAgo(m.updatedAt)}`;
}

function nextKey(key) {
  const [c, a] = key.split(":").map(Number);
  return `${c}:${a + 1}`;
}
