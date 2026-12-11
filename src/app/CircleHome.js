"use client";

// Circle home: today's portion, the shared reading track, and where everyone is.
// Refreshes every 20 seconds so "Reading now" stays live.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import BottomNav from "./BottomNav";
import DuneScene, { pathPoint, useDayPhase } from "./DuneScene";
import WeekStrip from "./WeekStrip";
import {
  CIRCLE_GONE,
  DEMO_CODE,
  VOTES_NEEDED,
  agreeJuz,
  loadCircle,
  loadReflections,
  leaveCurrentCircle,
  moveToJuz,
  proposeJuz,
  newInviteCode,
  removeMember,
  timeAgo,
  cheersFor,
  cheerText,
  sendCheer,
} from "@/lib/circle";
import { todayKey } from "@/lib/private";
import { juzLabel } from "@/lib/quranIndex";

const STATUS_STYLE = {
  Finished: "bg-tealsoft text-teal",
  "Reading now": "bg-tealsoft text-liveink",
  Reading: "bg-goldsoft text-goldink",
  "Not started": "bg-chip text-muted",
};

export default function CircleHome({ circleId, onLeave }) {
  const [data, setData] = useState(null);
  const phase = useDayPhase(); // fajr, day, evening or night, for the greeting (the scene follows it too)
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [talkCount, setTalkCount] = useState(null);
  // Host tools: "Manage" shows Remove on each member and a "New code" button.
  const [managing, setManaging] = useState(false);
  const [confirming, setConfirming] = useState(null); // the member we're asking about
  const [hostBusy, setHostBusy] = useState(false);
  const [hostNote, setHostNote] = useState(null);
  const [cheering, setCheering] = useState(null); // the friend whose cheers are open
  const [cheerNote, setCheerNote] = useState(null);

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
    const text = `Read the Quran with me on Rufaqa. Code ${data.circle.invite_code}: ${link}`;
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
        <button onClick={leave} className="min-h-11 rounded-xl border border-line font-bold text-teal">
          Back to start
        </button>
      </div>
    );
  }
  if (!data) return <p className="text-sm text-muted">Loading your circle…</p>;

  const { circle, members, index } = data;
  const me = members.find((m) => m.isMe);
  const juz = me?.juz ?? circle.juz; // the track shows the juz you're on
  const hereNow = members.filter((m) => m.online && !m.isMe);
  const j = index.juz[juz - 1];
  const myDone = me?.done ?? 0;
  const friends = members.filter((m) => !m.isMe);
  const readingNow = friends.filter((m) => m.status === "Reading now");
  const readToday = friends.filter((m) => m.updatedAt && todayKey(new Date(m.updatedAt)) === todayKey()).length;
  const stillReading = friends.filter((m) => m.juz < juz || m.done < m.total).length;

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
          <button onClick={invite} className="tap min-h-10 rounded-xl border border-line bg-card px-3.5 text-[13px] font-bold text-teal">
            {copied ? "Copied" : "Invite"}
          </button>
          {me && (
            <Link
              href="/me"
              aria-label="Your profile and progress"
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-card text-sm font-bold shadow-[0_0_0_1px_var(--line)]"
              style={{ background: me.color }}
            >
              {me.initial}
            </Link>
          )}
        </div>
      </div>

      <h1 className="mt-2.5 font-serif text-[31px] leading-tight">Today together</h1>

      {/* Today's juz as a path through the dunes, each friend's initial at their spot. */}
      <section className="mt-3 overflow-hidden rounded-[22px] border border-line bg-card">
        <Track members={members} juz={juz} quarters={j.quarters} count={j.count} />
        <div className="flex flex-col gap-3 px-4 pb-4 pt-2">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-muted">
              {GREETING[phase]}
              {readingNow.length > 0 && ` · ${names(readingNow)} ${readingNow.length === 1 ? "is" : "are"} reading now`}
            </span>
            <span className="font-serif text-[23px] leading-tight">
              Juz {juz} <span className="font-sans text-[13px] font-normal text-muted">{juzLabel(index, juz)}</span>
            </span>
            <span className="text-xs text-muted">
              {myDone > 0 && myDone < j.count
                ? `You're ${Math.round((myDone / j.count) * 100)}% through`
                : myDone === 0
                  ? `${j.count} ayat, from ${j.firstKey} to ${j.lastKey}`
                  : `All ${j.count} ayat read`}
              {readToday > 0 && ` · ${readToday} ${readToday === 1 ? "friend" : "friends"} read today`}
            </span>
          </div>
          {myDone < j.count ? (
            <Link
              href={`/read/juz/${juz}`}
              className="flex min-h-[46px] items-center justify-center rounded-xl bg-teal text-[15px] font-bold text-white"
            >
              {me?.verseKey ? `Continue after ${me.verseKey}` : `Start Juz ${juz} at ${j.firstKey}`}
            </Link>
          ) : (
            // Finished the last juz: celebrate, then offer a next step (start again, cheer the others).
            <div className="flex flex-col gap-2.5">
              <div className="rounded-xl bg-goldsoft px-3.5 py-3 text-goldink">
                <span className="block font-serif text-base">You finished Juz {juz}, alhamdulillah</span>
                <span className="text-[13px]">
                  {stillReading > 0
                    ? `${stillReading} ${stillReading === 1 ? "friend is" : "friends are"} still reading. Send them a cheer.`
                    : "Your whole circle has finished."}
                </span>
              </div>
              <div className="flex gap-2">
                <Link
                  href="/read/juz/1"
                  className="flex min-h-[46px] flex-grow items-center justify-center rounded-xl bg-teal text-[15px] font-bold text-white"
                >
                  Start Juz 1
                </Link>
                {stillReading > 0 && (
                  <a
                    href="#everyone"
                    className="flex min-h-[46px] items-center justify-center rounded-xl border border-lapisline bg-lapissoft px-4 text-[15px] font-bold text-lapisink"
                  >
                    Cheer
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <JuzChange
        circleId={circleId}
        circle={circle}
        me={me}
        proposal={data.proposal}
        index={index}
        onChange={refresh}
      />

      <HereNow people={hereNow} />

      <Together juzRead={data.juzRead} recent={data.recentFinishes} />

      <Cheers cheers={data.cheers} />

      <Link
        href="/talk"
        className="mt-3 flex min-h-14 items-center justify-between rounded-[18px] border border-line bg-card px-4"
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

      <WeekStrip circleId={circleId} members={members} />

      <Link
        href="/points"
        className="mt-3 flex min-h-14 items-center justify-between rounded-[18px] border border-line bg-card px-4"
      >
        <span className="flex flex-col">
          <span className="text-sm font-bold">Circle points</span>
          <span className="text-xs text-muted">This week and all time, from reading and reflecting</span>
        </span>
        <span aria-hidden="true" className="text-teal">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
        </span>
      </Link>

      <div id="everyone" className="mt-4 flex scroll-mt-4 items-baseline justify-between gap-2">
        <span className="font-serif text-[17px] font-semibold text-ink">Where everyone is</span>
        {data.isHost && (
          <button
            onClick={() => {
              setManaging(!managing);
              setConfirming(null);
              setHostNote(null);
            }}
            className="tap min-h-9 px-1 text-xs font-semibold text-teal underline-offset-2 hover:underline"
          >
            {managing ? "Done" : "Manage"}
          </button>
        )}
      </div>

      <ul className="mt-2 flex flex-col rounded-[18px] border border-line bg-card px-3.5 py-1">
        {members.map((m) => (
          <li key={m.id} className="border-b border-chip last:border-b-0">
          <div className="flex min-h-[60px] items-center gap-3">
            <span className="relative flex-shrink-0">
              <Avatar m={m} size={36} />
              {m.online && !m.isMe && (
                <span aria-label="Here now" className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-live" />
              )}
            </span>
            <div className="flex min-w-0 flex-grow flex-col gap-0.5">
              <span className="text-sm font-semibold">
                {m.name}
                {m.isMe && " (you)"}
              </span>
              <span className="truncate text-xs text-muted">{whereText(m)}</span>
              {m.lastFinish && (
                <span className="flex items-center gap-1.5 text-[11px] text-subtle">
                  Finished Juz {m.lastFinish.juz}
                  {m.lastFinish.first && (
                    <span className="rounded-full bg-goldsoft px-1.5 py-px text-[10px] font-bold text-goldink">First to finish</span>
                  )}
                </span>
              )}
            </div>
            {managing && !m.isMe ? (
              <button
                onClick={() => setConfirming(m)}
                className="tap min-h-9 rounded-xl border border-line bg-sand px-3 text-xs font-semibold text-coral"
              >
                Remove
              </button>
            ) : (
            <div className="flex flex-col items-end gap-1">
              <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLE[m.status]}`}>{m.status}</span>
              {m.isMe ? (
                <span className="text-[11px] text-subtle">
                  Juz {m.juz} · {Math.floor((m.done / m.total) * 100)}%
                </span>
              ) : (
                <button
                  onClick={() => {
                    setCheering(cheering === m.id ? null : m.id);
                    setCheerNote(null);
                  }}
                  aria-expanded={cheering === m.id}
                  className="tap min-h-7 rounded-full border border-lapisline bg-lapissoft px-2.5 text-[11px] font-bold text-lapisink"
                >
                  Cheer
                </button>
              )}
            </div>
            )}
          </div>
          {cheering === m.id && !managing && (
            <CheerPicker
              friend={m}
              sent={data.cheers.filter((c) => c.from_user === data.me && c.to_user === m.id && c.day === todayKey()).map((c) => c.kind)}
              note={cheerNote}
              onSend={async (kind) => {
                try {
                  await sendCheer(circleId, m.id, kind, todayKey());
                  setCheerNote(`Sent to ${m.name}`);
                  refresh();
                } catch (err) {
                  setCheerNote(err.message);
                }
              }}
            />
          )}
          </li>
        ))}
      </ul>

      {managing && confirming && (
        <div role="alertdialog" aria-label={`Remove ${confirming.name}?`} className="mt-3 flex flex-col gap-2.5 rounded-[18px] border border-coral/40 bg-card p-4">
          <p className="text-sm font-semibold text-ink">Remove {confirming.name} from the circle?</p>
          <p className="text-xs leading-normal text-body">
            Their spot and their reflections in this circle are removed, and they can&apos;t rejoin from this account. To be
            sure no one else gets in, make a new invite code below too.
          </p>
          <div className="flex gap-2">
            <button
              disabled={hostBusy}
              onClick={async () => {
                setHostBusy(true);
                try {
                  await removeMember(circle.id, confirming.id);
                  setHostNote(`${confirming.name} was removed.`);
                  setConfirming(null);
                  refresh();
                } catch (err) {
                  setHostNote(err.message);
                }
                setHostBusy(false);
              }}
              className="min-h-11 flex-1 rounded-xl bg-coral text-sm font-bold text-white disabled:opacity-60"
            >
              {hostBusy ? "Removing" : "Remove"}
            </button>
            <button onClick={() => setConfirming(null)} className="min-h-11 flex-1 rounded-xl border border-line bg-sand text-sm font-semibold">
              Cancel
            </button>
          </div>
        </div>
      )}

      {managing && (
        <div className="mt-3 flex flex-col gap-2 rounded-[18px] border border-line bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-sm font-semibold">
                Invite code <span className="font-mono tracking-widest">{circle.invite_code}</span>
              </span>
              <span className="text-xs text-muted">A new code stops the old one working. Friends already here stay.</span>
            </div>
            <button
              disabled={hostBusy}
              onClick={async () => {
                setHostBusy(true);
                try {
                  const code = await newInviteCode(circle.id);
                  setHostNote(`New code: ${code}. Share it only with friends you invite.`);
                  refresh();
                } catch (err) {
                  setHostNote(err.message);
                }
                setHostBusy(false);
              }}
              className="min-h-10 flex-shrink-0 rounded-xl bg-teal px-3 text-xs font-bold text-white disabled:opacity-60"
            >
              New code
            </button>
          </div>
        </div>
      )}

      {managing && hostNote && (
        <p role="status" className="mt-2 text-center text-xs text-body">
          {hostNote}
        </p>
      )}

      {members.length === 1 && (
        <div className="mt-3 flex flex-col gap-2.5 rounded-[18px] border border-dashed border-teal/40 bg-tealsoft p-4">
          <p className="text-sm leading-snug text-body">
            Reading together starts with one friend. Send them your invite and their spot appears on the track.
          </p>
          <button onClick={invite} className="min-h-11 rounded-xl bg-teal text-sm font-bold text-white">
            {copied ? "Invite copied" : "Invite a friend"}
          </button>
        </div>
      )}

      <p className="mt-4 text-center text-xs text-subtle">
        Invite code <span className="font-mono font-bold tracking-widest text-ink">{circle.invite_code}</span>
        {" · "}
        <button onClick={leave} className="underline">
          Switch circle
        </button>
      </p>
    </main>
  );
}

// Changing the circle's juz together: suggest, agree (2 needed), then each person moves or stays.
function JuzChange({ circleId, circle, me, proposal, index, onChange }) {
  const [picking, setPicking] = useState(false);
  const [pick, setPick] = useState(circle.juz === 30 ? 1 : circle.juz + 1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [stayed, setStayed] = useState(false);
  const isDemo = circle.invite_code === DEMO_CODE;
  const stayKey = proposal && `rufaqa:stay:${proposal.id}`;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setStayed(!!stayKey && localStorage.getItem(stayKey) === "1");
  }, [stayKey]);

  async function run(fn) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      setPicking(false);
      onChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const card = "mt-3 flex flex-col gap-2.5 rounded-[18px] border border-goldline bg-goldsoft p-4";
  const errorLine = error && <p role="alert" className="text-xs text-coral">{error}</p>;

  // 1. A suggestion is waiting for agreement.
  if (proposal?.open) {
    const left = proposal.hoursLeft;
    return (
      <section aria-label="Juz suggestion" className={card}>
        <p className="text-sm leading-snug">
          <span className="font-bold">{proposal.by}</span> suggests moving the circle to <span className="font-bold">Juz {proposal.juz}</span>
          <span className="text-muted"> · {juzLabel(index, proposal.juz)}</span>
        </p>
        <p className="text-xs text-muted">
          {proposal.agreed.length} of {VOTES_NEEDED} agreed: {proposal.agreed.join(", ")} · ends in {left < 48 ? `${left} hr` : "2 days"}
        </p>
        {proposal.iAgreed ? (
          <p className="text-xs font-semibold text-goldink">You agreed. Waiting for one more companion.</p>
        ) : (
          <button
            disabled={busy}
            onClick={() => run(() => agreeJuz(proposal.id))}
            className="min-h-11 rounded-xl bg-teal text-sm font-bold text-white disabled:opacity-60"
          >
            Agree to Juz {proposal.juz}
          </button>
        )}
        {isDemo && (
          <p className="text-xs text-subtle">Demo: try it. The demo goes back to Juz 29 about 10 minutes after the circle moves.</p>
        )}
        {errorLine}
      </section>
    );
  }

  // 2. It passed: move with your companions, or finish your current juz first.
  if (proposal?.passed && circle.juz === proposal.juz && me && me.juz !== proposal.juz && !stayed) {
    return (
      <section aria-label="The circle moved" className={card}>
        <p className="text-sm leading-snug">
          The circle moved to <span className="font-bold">Juz {proposal.juz}</span>
          <span className="text-muted"> · agreed by {proposal.agreed.join(" and ")}</span>
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            disabled={busy}
            onClick={() => run(() => moveToJuz(circleId, proposal.juz))}
            className="min-h-11 rounded-xl bg-teal px-2 text-[13px] font-bold text-white disabled:opacity-60"
          >
            Move with my companions
          </button>
          <button
            disabled={busy}
            onClick={() => {
              localStorage.setItem(stayKey, "1");
              setStayed(true);
            }}
            className="min-h-11 rounded-xl border border-line bg-card px-2 text-[13px] font-bold text-teal"
          >
            Keep reading Juz {me.juz}
          </button>
        </div>
        <p className="text-xs text-subtle">Your finished juz stay on your record either way.</p>
        {isDemo && (
          <p className="text-xs text-subtle">Demo: try it. The demo goes back to Juz 29 about 10 minutes after the circle moves.</p>
        )}
        {errorLine}
      </section>
    );
  }

  // 3. Nothing waiting: anyone can suggest a juz.
  if (isDemo) {
    return <p className="mt-2 px-1 text-xs text-subtle">The demo circle stays on Juz 29, so every visitor sees the same demo.</p>;
  }
  if (!picking) {
    return (
      <button onClick={() => setPicking(true)} className="mt-2 self-start px-1 text-[13px] font-semibold text-teal underline-offset-2 hover:underline">
        Suggest a different juz to the circle
      </button>
    );
  }
  return (
    <section aria-label="Suggest a juz" className={card}>
      <p className="text-sm">Suggest a juz. It changes when one more companion agrees.</p>
      <div className="flex gap-2">
        <select
          value={pick}
          onChange={(e) => setPick(Number(e.target.value))}
          aria-label="Juz"
          className="min-h-11 min-w-0 flex-grow rounded-xl border border-line bg-card px-3 text-sm"
        >
          {index.juz.map((j) =>
            j.number === circle.juz ? null : (
              <option key={j.number} value={j.number}>
                Juz {j.number} · {juzLabel(index, j.number)}
              </option>
            )
          )}
        </select>
        <button
          disabled={busy}
          onClick={() => run(() => proposeJuz(circleId, pick))}
          className="min-h-11 rounded-xl bg-teal px-4 text-sm font-bold text-white disabled:opacity-60"
        >
          Suggest
        </button>
      </div>
      <button onClick={() => setPicking(false)} className="self-start text-xs font-semibold text-muted">
        Cancel
      </button>
      {errorLine}
    </section>
  );
}

// Friends who have the app open right now, and what they're doing.
function HereNow({ people }) {
  if (people.length === 0) return null;
  const reading = people.filter((m) => m.status === "Reading now");
  const others = people.filter((m) => m.status !== "Reading now");
  const parts = [
    ...reading.map((m) => `${m.name} is reading ${m.verseKey}`),
    others.length ? `${names(others)} ${others.length > 1 ? "are" : "is"} here` : null,
  ].filter(Boolean);
  return (
    <section aria-label="Here now" className="mt-3 flex items-center gap-3 rounded-[18px] border border-tealline bg-tealsoft px-4 py-3">
      <div className="flex flex-shrink-0">
        {people.slice(0, 4).map((m, i) => (
          <span key={m.id} className={`relative ${i ? "-ml-2" : ""}`}>
            <Avatar m={m} size={30} className="border-2 border-tealsoft" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-tealsoft bg-live" />
          </span>
        ))}
      </div>
      <div className="flex min-w-0 flex-col">
        <span className="flex items-center gap-1.5 text-[13px] font-bold text-liveink">
          <span className="here-pulse h-2 w-2 rounded-full bg-live" />
          Here now
        </span>
        <span className="text-xs leading-snug text-body">{parts.join(" · ")}</span>
      </div>
    </section>
  );
}

function names(list) {
  const n = list.map((m) => m.name);
  return n.length <= 2 ? n.join(" and ") : `${n.slice(0, 2).join(", ")} and ${n.length - 2} more`;
}

// Each member's initial sits at their spot on the path through the dunes (the juz you're on).
// Friends already on a later juz sit at the flag with a small "Juz 30" tag; friends on an earlier one sit at the start.
function Track({ members, juz, quarters = [], count }) {
  const me = members.find((m) => m.isMe);
  const where = (m) => (m.juz > juz ? 100 : m.juz < juz ? 0 : (m.done / m.total) * 100);
  const label = members
    .map((m) => `${m.name}: ${m.juz !== juz ? `on Juz ${m.juz}` : m.done === 0 ? "not started" : `at ${m.verseKey}`}`)
    .join(", ");
  const mine = me ? where(me) : 0;

  return (
    <DuneScene label={`Where each member is in Juz ${juz}. ${label}`} progress={mine}>
      {/* The juz's quarter marks (the ۞ rub' al-hizb, from the Quran Foundation API) as small quiet dots:
          apricot once you've passed them. */}
      {quarters.map((q) => {
        const at = (q / count) * 100;
        return (
          <span
            key={q}
            className={`absolute h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-card ${mine >= at ? "bg-gold" : "bg-card"}`}
            style={pathPoint(at)}
          />
        );
      })}
      {spots(members, where).map(({ at, people }) => {
        // One avatar per spot: you first, then whoever is reading now. The rest become a "+2" badge.
        const lead = people.find((m) => m.isMe) ?? people.find((m) => m.status === "Reading now") ?? people[0];
        const extra = people.length - 1;
        const live = people.some((m) => m.status === "Reading now");
        // Keep avatars off the very ends, so the flag at the finish stays visible.
        const shown = Math.min(94, Math.max(4, at));
        return (
          <div
            key={at}
            className={`absolute -translate-x-1/2 -translate-y-[calc(100%+3px)] ${lead.isMe ? "z-10" : ""}`}
            style={pathPoint(shown)}
          >
            {/* A soft growing ring when someone here is reading right now. */}
            {live && <span aria-hidden="true" className="presence absolute inset-0 rounded-full border-2 border-live" />}
            <Avatar
              m={lead}
              size={28}
              className={`relative border-[2.5px] ${lead.status === "Reading now" ? "border-live" : lead.isMe ? "border-gold" : "border-card"}`}
            />
            {extra > 0 && (
              <span className="absolute left-[calc(100%-5px)] top-1/2 flex h-4 min-w-4 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-card bg-teal px-1 text-[9px] font-bold text-white">
                +{extra}
              </span>
            )}
            {lead.juz !== juz && (
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-card px-1.5 text-[9px] font-bold text-goldink">
                Juz {lead.juz}
              </span>
            )}
          </div>
        );
      })}
    </DuneScene>
  );
}

const GREETING = { fajr: "Good morning", day: "Good afternoon", evening: "Good evening", night: "Good evening" };

// Group members who stopped at the same ayah.
function spots(members, where) {
  // Friends close together (within about one avatar's width) share one spot, so initials never overlap.
  const sorted = [...members].sort((a, b) => where(a) - where(b));
  const groups = [];
  for (const m of sorted) {
    const last = groups[groups.length - 1];
    if (last && where(m) - last.at < 9) last.people.push(m);
    else groups.push({ at: where(m), people: [m] });
  }
  return groups;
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
  if (m.done === m.total) return `Finished Juz ${m.juz} · ${timeAgo(m.updatedAt)}`;
  if (!m.verseKey) return m.lastFinish ? `Starting Juz ${m.juz}` : "Not started yet";
  if (m.status === "Reading now") return `Reading now at ${m.verseKey}`;
  return `Stopped at ${m.verseKey} · ${timeAgo(m.updatedAt)}`;
}

// One-tap cheers for a friend: preset messages only (no free text), one of each kind a day.
function CheerPicker({ friend, sent, note, onSend }) {
  const [busy, setBusy] = useState(null);
  return (
    <div className="mb-3 flex flex-col gap-2 rounded-xl bg-lapissoft p-2.5">
      <span className="text-xs font-semibold text-lapisink">Cheer {friend.name} on</span>
      <div className="flex flex-wrap gap-1.5">
        {cheersFor(friend).map(({ kind, detail }) => {
          const done = sent.includes(kind);
          return (
            <button
              key={kind}
              disabled={done || busy === kind}
              onClick={async () => {
                setBusy(kind);
                await onSend(kind);
                setBusy(null);
              }}
              className={`tap min-h-9 rounded-xl border px-3 text-left text-xs font-semibold ${
                done ? "border-lapisline bg-card text-subtle" : "border-lapisline bg-card text-lapisink"
              }`}
            >
              {cheerText(kind, detail)}
              {done && " · sent today"}
            </button>
          );
        })}
      </div>
      {note && <span className="text-[11px] text-lapisink">{note}</span>}
    </div>
  );
}

// Cheers in the circle from the last 2 days, newest first. Ones for you come first and stand out.
function Cheers({ cheers }) {
  if (!cheers?.length) return null;
  const mine = cheers.filter((c) => c.to.isMe);
  const list = [...mine, ...cheers.filter((c) => !c.to.isMe)].slice(0, 4);
  return (
    <section aria-label="Cheers" className="mt-3 flex flex-col gap-2 rounded-[18px] border border-line bg-card px-4 py-3">
      <span className="flex items-baseline justify-between">
        <span className="font-serif text-[17px]">Cheers</span>
        {mine.length > 0 && <span className="text-xs font-semibold text-lapis">{mine.length} for you</span>}
      </span>
      <ul className="flex flex-col gap-1.5">
        {list.map((c) => (
          <li key={c.id} className={`flex items-center gap-2.5 rounded-xl px-2 py-1.5 ${c.to.isMe ? "bg-lapissoft" : ""}`}>
            <Avatar m={c.from} size={26} />
            <span className="min-w-0 flex-1 text-[13px] leading-snug text-body">
              <span className="font-semibold text-ink">{c.from.isMe ? "You" : c.from.name}</span>
              {" to "}
              <span className="font-semibold text-ink">{c.to.isMe ? "you" : c.to.name}</span>: {c.text}
            </span>
            <span className="flex-shrink-0 text-[11px] text-subtle">{timeAgo(c.created_at)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// The circle's shared count: every juz anyone has finished, 30 juz = one khatm. Plus who finished a juz
// in the last 24 hours, so the circle can congratulate them.
function Together({ juzRead, recent }) {
  if (!juzRead) return null;
  const khatms = Math.floor(juzRead / 30);
  const toward = juzRead % 30;
  return (
    <section aria-label="Read together" className="mt-3 flex flex-col gap-2 rounded-[18px] border border-goldline bg-goldsoft px-4 py-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-bold">Together you&apos;ve read {juzRead} juz</span>
        {khatms > 0 && (
          <span className="flex-shrink-0 text-xs font-semibold text-goldink">
            {khatms} {khatms === 1 ? "khatm" : "khatms"}
          </span>
        )}
      </div>
      {/* 30 small steps toward the next khatm. */}
      <div role="img" aria-label={`${toward} of 30 juz toward the ${khatms ? "next" : "first"} khatm`} className="grid grid-cols-[repeat(30,minmax(0,1fr))] gap-[2px]">
        {Array.from({ length: 30 }, (_, i) => (
          <span key={i} className={`h-1.5 rounded-full ${i < toward ? "bg-gold" : "bg-card"}`} />
        ))}
      </div>
      <span className="text-xs text-body">
        {toward === 0 ? "A full khatm, alhamdulillah. The next one starts now." : `${30 - toward} juz to go for ${khatms ? "the next" : "a full"} khatm together`}
      </span>
      {recent?.length > 0 && (
        <ul className="flex flex-col gap-1 border-t border-goldline pt-2">
          {recent.slice(0, 3).map((f) => (
            <li key={`${f.member.id}-${f.juz}`} className="flex items-center gap-2 text-xs">
              <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ background: f.member.dot }} />
              <span>
                <span className="font-semibold">{f.member.isMe ? "You" : f.member.name}</span> finished Juz {f.juz}
                <span className="text-muted"> · {ago(f.at)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ago(at) {
  const min = Math.round((Date.now() - new Date(at).getTime()) / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  return `${Math.round(min / 60)} hr ago`;
}
