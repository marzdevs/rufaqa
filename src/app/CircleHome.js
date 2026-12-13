"use client";

// Circle home: today's portion, the shared reading track, and where everyone is.
// Refreshes every 20 seconds so "Reading now" stays live.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import BottomNav from "./BottomNav";
import DuneScene, { pathPoint, useDayPhase } from "./DuneScene";
import { EveryoneArt, KhatmArt, KhatmWheel, PointsArt, ReadingArt, TeaArt, VoteDunes, VoteSign, WindowArt } from "./CardArt";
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
import { useT } from "@/lib/lang";
import { LangToggle } from "./LangRoot";
import LoadingScreen from "./LoadingScreen";

// Status chips on the warm sand "Where everyone is" card.
const STATUS_STYLE = {
  Finished: "bg-moon text-goldink",
  "Reading now": "bg-here text-white",
  Reading: "bg-white text-everyonesub",
  "Not started": "bg-everyoneline text-everyonesub",
};

export default function CircleHome({ circleId, onLeave }) {
  const { t, ar } = useT();
  const [data, setData] = useState(null);
  const phase = useDayPhase(); // fajr, day, evening or night, for the greeting (the scene follows it too)
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [talkCount, setTalkCount] = useState(null);
  const [latestTalk, setLatestTalk] = useState(null); // the newest reflection someone wrote (not the automatic "Finished Juz" posts)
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
      .then((r) => {
        setTalkCount(r.length);
        setLatestTalk(r.find((x) => !x.title?.startsWith("Finished Juz")) ?? null);
      })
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
    const text = t("Read the Quran with me on Rufaqa. Code {code}: {link}", { code: data.circle.invite_code, link });
    if (navigator.share) {
      navigator.share({ title: t("Join my Rufaqa circle"), text, url: link }).catch(() => {});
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
          {t("Couldn't load your circle: {error}", { error: t(error) })}
        </p>
        <button onClick={leave} className="min-h-11 rounded-xl border border-line font-bold text-teal">
          {t("Back to start")}
        </button>
      </div>
    );
  }
  if (!data) return <LoadingScreen label="Loading your circle…" />;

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
    <main data-wide className="flex flex-col pb-24">
      <BottomNav active="/" />
      <div className="flex items-center justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex">
            {members.slice(0, 3).map((m, i) => (
              <Avatar key={m.id} m={m} size={30} className={`border-2 border-sand ${i ? "-ms-2" : ""}`} />
            ))}
            {members.length > 3 && (
              <span className="-ms-2 flex h-[30px] w-[30px] items-center justify-center rounded-full border-2 border-sand bg-line text-[10px] font-bold">
                <bdi dir="ltr">+{members.length - 3}</bdi>
              </span>
            )}
          </div>
          <span dir="auto" className="truncate text-[13px] text-muted">{circle.name}</span>
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          <LangToggle />
          <button onClick={invite} className="tap min-h-10 rounded-xl border border-line bg-card px-3.5 text-[13px] font-bold text-teal">
            {copied ? t("Copied") : t("Invite")}
          </button>
          {me && (
            <Link
              href="/me"
              aria-label={t("Your profile and progress")}
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-card text-sm font-bold shadow-[0_0_0_1px_var(--line)]"
              style={{ background: me.color }}
            >
              {me.initial}
            </Link>
          )}
        </div>
      </div>

      <h1 className="mt-2.5 font-serif text-[31px] leading-tight">{t("Today together")}</h1>

      {/* On a computer: two columns. Left: today's juz, the vote, Here now, khatm. Right: everything social. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-5">
      <div className="flex flex-col">
      {/* Today's juz as a path through the dunes, each friend's initial at their spot. The card is the arch
          itself: the details sit on the front dune, which follows the sky (sand by day, dusk-brown at night). */}
      <section data-sky={phase} className="mt-3 text-sceneink">
        <Track members={members} juz={juz} quarters={j.quarters} count={j.count} />
        <div className="-mt-px flex flex-col gap-3 rounded-b-[22px] bg-dune3 px-4 pb-4 pt-1">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-scenesub">
              {t(GREETING[phase])}
              {readingNow.length > 0 && ` · ${t(readingNow.length === 1 ? "{names} is reading now" : "{names} are reading now", { names: names(readingNow, t) })}`}
            </span>
            <span className="font-serif text-[23px] leading-tight">
              {t("Juz {n}", { n: juz })} <span className="font-sans text-[13px] font-normal text-scenesub">{juzLabel(index, juz, ar)}</span>
            </span>
            <span className="text-xs text-scenesub">
              {myDone > 0 && myDone < j.count
                ? t("You're {pct}% through", { pct: Math.round((myDone / j.count) * 100) })
                : myDone === 0
                  ? t("{n} ayat, from {from} to {to}", { n: j.count, from: j.firstKey, to: j.lastKey })
                  : t("All {n} ayat read", { n: j.count })}
              {readToday > 0 && ` · ${t(readToday === 1 ? "1 friend read today" : "{n} friends read today", { n: readToday })}`}
            </span>
          </div>
          {myDone < j.count ? (
            <Link
              href={`/read/juz/${juz}`}
              className="flex min-h-[46px] items-center justify-center rounded-xl bg-teal text-[15px] font-bold text-white"
            >
              {me?.verseKey ? t("Continue after {key}", { key: me.verseKey }) : t("Start Juz {n} at {key}", { n: juz, key: j.firstKey })}
            </Link>
          ) : (
            // Finished the last juz: celebrate, then offer a next step (start again, cheer the others).
            <div className="flex flex-col gap-2.5">
              <div className="rounded-xl bg-card px-3.5 py-3 text-goldink">
                <span className="block font-serif text-base">{t("You finished Juz {n}, alhamdulillah", { n: juz })}</span>
                <span className="text-[13px]">
                  {stillReading > 0
                    ? t(stillReading === 1 ? "1 friend is still reading. Send them a cheer." : "{n} friends are still reading. Send them a cheer.", { n: stillReading })
                    : t("Your whole circle has finished.")}
                </span>
              </div>
              <div className="flex gap-2">
                <Link
                  href="/read/juz/1"
                  className="flex min-h-[46px] flex-grow items-center justify-center rounded-xl bg-teal text-[15px] font-bold text-white"
                >
                  {t("Start Juz {n}", { n: 1 })}
                </Link>
                {stillReading > 0 && (
                  <a
                    href="#everyone"
                    className="flex min-h-[46px] items-center justify-center rounded-xl bg-cheers px-4 text-[15px] font-bold text-white"
                  >
                    {t("Cheer")}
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
        members={members}
        onChange={refresh}
      />

      <HereNow people={hereNow} juz={juz} />

      <Together juzRead={data.juzRead} recent={data.recentFinishes} />

      </div>
      <div className="flex flex-col">
      <Cheers cheers={data.cheers} />

      {/* Circle talk: a peek at the newest reflection someone in the circle wrote (their own words). */}
      <Link href="/talk" className="relative mt-3 flex min-h-[150px] overflow-hidden rounded-[20px] bg-talk text-white">
        <WindowArt />
        <span className="relative flex max-w-[185px] flex-col gap-2 p-4">
        <span className="flex flex-col">
          <span className="font-serif text-[17px]">{t("Circle talk")}</span>
          <span className="flex items-center gap-0.5 text-xs text-talksub">
            {talkCount ? t(talkCount === 1 ? "1 reflection" : "{n} reflections", { n: talkCount }) : t("Open")}
            <svg aria-hidden="true" className="flip-rtl" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
          </span>
        </span>
        {latestTalk ? (
          <span className="flex flex-col gap-1">
            <span dir="auto" className="line-clamp-3 text-[13px] leading-snug">&ldquo;{latestTalk.body}&rdquo;</span>
            <span className="text-[11px] text-talksub">
              {latestTalk.isMe ? t("You") : latestTalk.name}
              {latestTalk.verse_key && ` ${t("on {key}", { key: latestTalk.verse_key })}`}
              {latestTalk.benefited > 0 && ` · ${t("{n} Benefited", { n: latestTalk.benefited })}`}
            </span>
          </span>
        ) : (
          <span className="text-xs text-talksub">{talkCount === 0 ? t("No reflections yet. Tap Reflect on any ayah to share one.") : t("Reflections from your circle")}</span>
        )}
        </span>
      </Link>

      <WeekStrip circleId={circleId} members={members} />

      <Link
        href="/points"
        className="relative mt-3 flex min-h-[88px] items-center overflow-hidden rounded-[20px] bg-points px-4 text-white"
      >
        <PointsArt />
        <span className="relative flex max-w-[190px] flex-col gap-0.5">
          <span className="flex items-center gap-0.5 font-serif text-[17px]">
            {t("Circle points")}
            <svg aria-hidden="true" className="flip-rtl" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
          </span>
          <span className="text-xs text-pointssub">{t("This week and all time, from reading and reflecting")}</span>
        </span>
      </Link>

      <section id="everyone" aria-label={t("Where everyone is")} className="relative mt-3 scroll-mt-4 overflow-hidden rounded-[20px] bg-everyone px-3.5 pb-8 pt-11 text-everyoneink">
      <EveryoneArt />
      <div className="relative flex items-baseline justify-between gap-2">
        <span className="font-serif text-[17px]">{t("Where everyone is")}</span>
        {data.isHost && (
          <button
            onClick={() => {
              setManaging(!managing);
              setConfirming(null);
              setHostNote(null);
            }}
            className="tap min-h-9 px-1 text-xs font-semibold text-everyonesub underline-offset-2 hover:underline"
          >
            {managing ? t("Done") : t("Manage")}
          </button>
        )}
      </div>

      <ul className="relative mt-1 flex flex-col">
        {members.map((m) => (
          <li key={m.id} className="border-b border-everyoneline last:border-b-0">
          <div className="flex min-h-[60px] items-center gap-3">
            <span className="relative flex-shrink-0">
              <Avatar m={m} size={36} className="border-2 border-white" />
              {m.online && !m.isMe && (
                <span aria-label={t("Here now")} className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-everyone bg-live" />
              )}
            </span>
            <div className="flex min-w-0 flex-grow flex-col gap-0.5">
              <span className="text-sm font-semibold">
                {m.name}
                {m.isMe && ` ${t("(you)")}`}
              </span>
              <span className="truncate text-xs text-everyonesub">{whereText(m, t)}</span>
              {m.lastFinish && (
                <span className="flex items-center gap-1.5 text-[11px] text-everyonesub">
                  {t("Finished Juz {n}", { n: m.lastFinish.juz })}
                  {m.lastFinish.first && (
                    <span className="rounded-full bg-gold px-1.5 py-px text-[10px] font-bold text-white">{t("First to finish")}</span>
                  )}
                </span>
              )}
            </div>
            {managing && !m.isMe ? (
              <button
                onClick={() => setConfirming(m)}
                className="tap min-h-9 rounded-xl bg-white px-3 text-xs font-semibold text-coral"
              >
                {t("Remove")}
              </button>
            ) : (
            <div className="flex flex-col items-end gap-1">
              <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLE[m.status]}`}>{t(m.status)}</span>
              {m.isMe ? (
                <span className="text-[11px] text-everyonesub">
                  {t("Juz {n}", { n: m.juz })} · {Math.floor((m.done / m.total) * 100)}%
                </span>
              ) : (
                <button
                  onClick={() => {
                    setCheering(cheering === m.id ? null : m.id);
                    setCheerNote(null);
                  }}
                  aria-expanded={cheering === m.id}
                  className="tap min-h-7 rounded-full bg-cheers px-3 text-[11px] font-bold text-white"
                >
                  {t("Cheer")}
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
                  setCheerNote(t("Sent to {name}", { name: m.name }));
                  refresh();
                } catch (err) {
                  setCheerNote(t(err.message));
                }
              }}
            />
          )}
          </li>
        ))}
      </ul>
      </section>

      {managing && confirming && (
        <div role="alertdialog" aria-label={t("Remove {name}?", { name: confirming.name })} className="mt-3 flex flex-col gap-2.5 rounded-[18px] border border-coral/40 bg-card p-4">
          <p className="text-sm font-semibold text-ink">{t("Remove {name} from the circle?", { name: confirming.name })}</p>
          <p className="text-xs leading-normal text-body">
            {t("Their spot and their reflections in this circle are removed, and they can't rejoin from this account. To be sure no one else gets in, make a new invite code below too.")}
          </p>
          <div className="flex gap-2">
            <button
              disabled={hostBusy}
              onClick={async () => {
                setHostBusy(true);
                try {
                  await removeMember(circle.id, confirming.id);
                  setHostNote(t("{name} was removed.", { name: confirming.name }));
                  setConfirming(null);
                  refresh();
                } catch (err) {
                  setHostNote(t(err.message));
                }
                setHostBusy(false);
              }}
              className="min-h-11 flex-1 rounded-xl bg-coral text-sm font-bold text-white disabled:opacity-60"
            >
              {hostBusy ? t("Removing") : t("Remove")}
            </button>
            <button onClick={() => setConfirming(null)} className="min-h-11 flex-1 rounded-xl border border-line bg-sand text-sm font-semibold">
              {t("Cancel")}
            </button>
          </div>
        </div>
      )}

      {managing && (
        <div className="mt-3 flex flex-col gap-2 rounded-[18px] border border-line bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-sm font-semibold">
                {t("Invite code")} <span className="font-mono tracking-widest">{circle.invite_code}</span>
              </span>
              <span className="text-xs text-muted">{t("A new code stops the old one working. Friends already here stay.")}</span>
            </div>
            <button
              disabled={hostBusy}
              onClick={async () => {
                setHostBusy(true);
                try {
                  const code = await newInviteCode(circle.id);
                  setHostNote(t("New code: {code}. Share it only with friends you invite.", { code }));
                  refresh();
                } catch (err) {
                  setHostNote(t(err.message));
                }
                setHostBusy(false);
              }}
              className="min-h-10 flex-shrink-0 rounded-xl bg-teal px-3 text-xs font-bold text-white disabled:opacity-60"
            >
              {t("New code")}
            </button>
          </div>
        </div>
      )}

      {managing && hostNote && (
        <p role="status" className="mt-2 text-center text-xs text-body">
          {hostNote}
        </p>
      )}

      <BetaCard />

      </div>
      </div>

      {members.length === 1 && (
        <div className="mt-3 flex flex-col gap-2.5 rounded-[18px] border border-dashed border-teal/40 bg-tealsoft p-4">
          <p className="text-sm leading-snug text-body">
            {t("Reading together starts with one friend. Send them your invite and their spot appears on the track.")}
          </p>
          <button onClick={invite} className="min-h-11 rounded-xl bg-teal text-sm font-bold text-white">
            {copied ? t("Invite copied") : t("Invite a friend")}
          </button>
        </div>
      )}

      <p className="mt-4 text-center text-xs text-subtle">
        {t("Invite code")} <span className="font-mono font-bold tracking-widest text-ink">{circle.invite_code}</span>
        {" · "}
        <button onClick={leave} className="underline">
          {t("Switch circle")}
        </button>
      </p>
    </main>
  );
}

// A gentle note about the coming phone app, linking to the beta list (a Tally form; Rufaqa stores nothing
// there). The close button hides it for good on this device. Starts hidden so the server and the first
// render agree, then shows once we know it wasn't closed before.
const BETA_HIDDEN_KEY = "rufaqa:betaCardHidden";

function BetaCard() {
  const { t } = useT();
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(localStorage.getItem(BETA_HIDDEN_KEY) !== "1");
  }, []);
  if (!show) return null;
  return (
    <aside
      aria-label={t("Rufaqa is coming to your phone")}
      className="relative mt-3 flex items-center gap-3 rounded-[20px] border border-line bg-card px-4 py-3.5 shadow-[0_0_0_3px_var(--tealsoft)]"
    >
      <PhoneSoonArt />
      <div className="flex flex-col gap-0.5 pe-7">
        <span className="text-sm font-bold text-ink">{t("Rufaqa is coming to your phone")}</span>
        <span className="text-xs leading-snug text-muted">{t("iPhone and Android, in shaa Allah. Be among the first to try it.")}</span>
        <a
          href="https://tally.so/r/laNzgV"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex min-h-11 items-center self-start rounded-xl bg-teal px-3.5 text-[13px] font-bold text-white"
        >
          {t("Join the beta list")}
        </a>
      </div>
      <button
        onClick={() => {
          localStorage.setItem(BETA_HIDDEN_KEY, "1");
          setShow(false);
        }}
        aria-label={t("Hide")}
        className="absolute end-1.5 top-1.5 grid h-11 w-11 place-items-center rounded-full text-subtle"
      >
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </aside>
  );
}

// A small original drawing: a phone standing in the dunes under the moon, with three friends' dots.
function PhoneSoonArt() {
  return (
    <svg aria-hidden="true" width="58" height="58" viewBox="0 0 58 58" className="flex-none">
      <defs>
        <linearGradient id="phoneSoonSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--tealsoft)" />
          <stop offset="1" stopColor="var(--sand)" />
        </linearGradient>
        <clipPath id="phoneSoonClip"><rect width="58" height="58" rx="14" /></clipPath>
      </defs>
      <g clipPath="url(#phoneSoonClip)">
        <rect width="58" height="58" fill="url(#phoneSoonSky)" />
        <ellipse cx="29" cy="60" rx="44" ry="12" fill="var(--dune1)" />
        <rect x="19" y="10" width="20" height="36" rx="5" fill="var(--card)" stroke="var(--teal)" strokeWidth="3" />
        <circle cx="25" cy="22" r="2.4" fill="var(--lapis)" opacity=".45" />
        <circle cx="29" cy="28" r="2.4" fill="var(--live)" opacity=".45" />
        <circle cx="33" cy="34" r="2.4" fill="var(--gold)" opacity=".5" />
        <circle cx="47" cy="12" r="5" fill="var(--moon)" />
        <circle cx="49.5" cy="10.5" r="4.6" fill="var(--tealsoft)" />
      </g>
    </svg>
  );
}

// Changing the circle's juz together: suggest, agree (2 needed), then each person moves or stays.
function JuzChange({ circleId, circle, me, proposal, index, members, onChange }) {
  const [picking, setPicking] = useState(false);
  const [pick, setPick] = useState(circle.juz === 30 ? 1 : circle.juz + 1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [stayed, setStayed] = useState(false);
  const [later, setLater] = useState(false); // "Not yet": hide the vote for you (on this phone)
  const { t, ar } = useT();
  const isDemo = circle.invite_code === DEMO_CODE;
  const stayKey = proposal && `rufaqa:stay:${proposal.id}`;
  const laterKey = proposal && `rufaqa:later:${proposal.id}`;

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only readable after mount */
    setStayed(!!stayKey && localStorage.getItem(stayKey) === "1");
    setLater(!!laterKey && localStorage.getItem(laterKey) === "1");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [stayKey, laterKey]);

  async function run(fn) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      setPicking(false);
      onChange();
    } catch (err) {
      setError(t(err.message));
    } finally {
      setBusy(false);
    }
  }

  // Every state of the circle vote is the same deep blue card with the signpost scene.
  const deep = "relative mt-3 min-h-[178px] overflow-hidden rounded-[20px] bg-vote text-white";
  const deepError = error && <p role="alert" className="text-xs font-semibold text-white">{error}</p>;

  // 1. A suggestion is waiting for agreement.
  if (proposal?.open && !(later && !proposal.iAgreed)) {
    const left = proposal.hoursLeft;
    const voters = proposal.agreed.map((n) => members.find((m) => m.name === n)).filter(Boolean);
    return (
      <section aria-label={t("Juz suggestion")} className="relative mt-3 min-h-[178px] overflow-hidden rounded-[20px] bg-vote text-white">
        <VoteDunes />
        <VoteSign />
        <div className="relative flex max-w-[190px] flex-col gap-2.5 p-4 pb-7">
        <span className="text-xs text-votesub">
          {t("Circle vote")} · {left < 48 ? t("{n} hr left", { n: left }) : t("2 days left")}{isDemo && ` · ${t("Demo")}`}
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="font-serif text-lg leading-tight">{t("Move the circle to Juz {n}?", { n: proposal.juz })}</span>
          <span className="text-xs text-votesub">
            {juzLabel(index, proposal.juz, ar)} · {t("suggested by {name}", { name: proposal.by })}
          </span>
        </div>
        {/* Who agreed so far, and how many agreements it needs. */}
        <div className="flex items-center gap-2.5" role="img" aria-label={t("{n} of {total} agreed: {names}", { n: proposal.agreed.length, total: VOTES_NEEDED, names: proposal.agreed.join(", ") })}>
          <span className="flex">
            {voters.map((m, i) => (
              <Avatar key={m.id} m={m} size={26} className={`border-2 border-white ${i ? "-ml-1.5" : ""}`} />
            ))}
            {!proposal.iAgreed && me && <Avatar m={me} size={26} className={`border-2 border-dashed border-votesub ${voters.length ? "-ml-1.5" : ""}`} />}
          </span>
          <span className="flex flex-1 gap-1">
            {Array.from({ length: VOTES_NEEDED }, (_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i < proposal.agreed.length ? "bg-white" : "bg-white/25"}`} />
            ))}
          </span>
          <span className="text-xs text-votesub">
            {t("{n} of {total}", { n: proposal.agreed.length, total: VOTES_NEEDED })}
          </span>
        </div>
        {proposal.iAgreed ? (
          <p className="text-xs font-semibold text-white">{t("You agreed. Waiting for one more companion.")}</p>
        ) : (
          <div className="flex gap-2">
            <button
              disabled={busy}
              onClick={() => run(() => agreeJuz(proposal.id))}
              className="min-h-11 flex-grow rounded-xl bg-white text-sm font-bold text-vote disabled:opacity-60"
            >
              {t("Agree")}
            </button>
            <button
              onClick={() => {
                localStorage.setItem(laterKey, "1");
                setLater(true);
              }}
              className="min-h-11 rounded-xl border-[1.5px] border-votesub/60 px-3 text-sm font-semibold text-white"
            >
              {t("Not yet")}
            </button>
          </div>
        )}
        {isDemo && <p className="text-[11px] leading-snug text-votesub">{t("The demo goes back to Juz 29 about 10 minutes after it moves.")}</p>}
        {error && <p role="alert" className="text-xs font-semibold text-white">{error}</p>}
        </div>
      </section>
    );
  }

  // 2. It passed: move with your companions, or finish your current juz first.
  if (proposal?.passed && circle.juz === proposal.juz && me && me.juz !== proposal.juz && !stayed) {
    return (
      <section aria-label={t("The circle moved")} className={deep}>
        <VoteDunes />
        <VoteSign />
        <div className="relative flex max-w-[210px] flex-col gap-2.5 p-4 pb-7">
        <span className="text-xs text-votesub">{t("Circle vote passed")}</span>
        <div className="flex flex-col gap-0.5">
          <span className="font-serif text-lg leading-tight">{t("The circle moved to Juz {n}", { n: proposal.juz })}</span>
          <span className="text-xs text-votesub">{t("Agreed by {names}", { names: proposal.agreed.join(ar ? " و" : " and ") })}</span>
        </div>
        <div className="flex flex-col gap-2">
          <button
            disabled={busy}
            onClick={() => run(() => moveToJuz(circleId, proposal.juz))}
            className="min-h-11 rounded-xl bg-white px-3 text-[13px] font-bold text-vote disabled:opacity-60"
          >
            {t("Move with my companions")}
          </button>
          <button
            disabled={busy}
            onClick={() => {
              localStorage.setItem(stayKey, "1");
              setStayed(true);
            }}
            className="min-h-11 rounded-xl border-[1.5px] border-votesub/60 px-3 text-[13px] font-semibold text-white"
          >
            {t("Keep reading Juz {n}", { n: me.juz })}
          </button>
        </div>
        <p className="text-[11px] leading-snug text-votesub">{t("Your finished juz stay on your record either way.")}</p>
        {isDemo && (
          <p className="text-[11px] leading-snug text-votesub">{t("Demo: try it. The demo goes back to Juz 29 about 10 minutes after the circle moves.")}</p>
        )}
        {deepError}
        </div>
      </section>
    );
  }

  // 3. Nothing waiting: anyone can suggest a juz.
  if (isDemo) {
    return <p className="mt-2 px-1 text-xs text-subtle">{t("The demo circle stays on Juz 29, so every visitor sees the same demo.")}</p>;
  }
  return (
    <section aria-label={t("Suggest a juz")} className={deep}>
      <VoteDunes />
      <VoteSign />
      <div className="relative flex max-w-[200px] flex-col gap-2.5 p-4 pb-7">
      <span className="text-xs text-votesub">{t("Circle vote")}</span>
      <div className="flex flex-col gap-0.5">
        <span className="font-serif text-lg leading-tight">{t("Read a different juz together?")}</span>
        <span className="text-xs text-votesub">{t("Suggest one. The circle moves when one more companion agrees.")}</span>
      </div>
      {!picking ? (
        <button onClick={() => setPicking(true)} className="min-h-11 self-start rounded-xl bg-white px-4 text-sm font-bold text-vote">
          {t("Suggest a juz")}
        </button>
      ) : (
      <>
      <div className="flex flex-col gap-2">
        <select
          value={pick}
          onChange={(e) => setPick(Number(e.target.value))}
          aria-label={t("Juz")}
          className="min-h-11 min-w-0 rounded-xl bg-white px-3 text-sm text-ink"
        >
          {index.juz.map((j) =>
            j.number === circle.juz ? null : (
              <option key={j.number} value={j.number}>
                {t("Juz {n}", { n: j.number })} · {juzLabel(index, j.number, ar)}
              </option>
            )
          )}
        </select>
        <button
          disabled={busy}
          onClick={() => run(() => proposeJuz(circleId, pick))}
          className="min-h-11 rounded-xl bg-white px-4 text-sm font-bold text-vote disabled:opacity-60"
        >
          {t("Suggest")}
        </button>
      </div>
      <button onClick={() => setPicking(false)} className="tap self-start text-xs font-semibold text-votesub">
        {t("Cancel")}
      </button>
      </>
      )}
      {deepError}
      </div>
    </section>
  );
}

// Friends who have the app open right now, and what they're doing.
function HereNow({ people, juz }) {
  const { t } = useT();
  if (people.length === 0) return null;
  const reading = people.filter((m) => m.status === "Reading now");
  const others = people.filter((m) => m.status !== "Reading now");
  const lead = reading[0] ?? people[0];
  const main = reading.length
    ? reading.length === 1
      ? t("{names} is reading {key} now", { names: names(reading, t), key: lead.verseKey })
      : t("{names} are reading now", { names: names(reading, t) })
    : t(others.length > 1 ? "{names} are here now" : "{names} is here now", { names: names(others, t) });
  const rest = reading.length && others.length ? t(others.length > 1 ? "{names} are here too" : "{names} is here too", { names: names(others, t) }) : null;
  return (
    <section aria-label={t("Here now")} className="relative mt-3 min-h-[132px] overflow-hidden rounded-[20px] bg-here text-white">
      <ReadingArt />
      <div className="relative flex max-w-[180px] flex-col gap-1 p-4">
        <span className="flex items-center gap-2">
          {/* The same soft growing ring as on the dune track. */}
          <span className="relative flex-shrink-0">
            {reading.length > 0 && <span aria-hidden="true" className="presence absolute inset-0 rounded-full border-2 border-liveglow" />}
            <Avatar m={lead} size={32} className="relative border-[2.5px] border-liveglow" />
            {people.length > 1 && (
              <span className="absolute -bottom-1 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border-[1.5px] border-here bg-white px-1 text-[9px] font-bold text-here">
                <bdi dir="ltr">+{people.length - 1}</bdi>
              </span>
            )}
          </span>
          <span className="text-xs text-heresub">{t("Here now")}</span>
        </span>
        <span className="mt-1 text-[13px] leading-snug">{main}</span>
        {rest && <span className="text-xs text-heresub">{rest}</span>}
        {reading.length > 0 && (
          <Link
            href={`/read/juz/${juz}`}
            className="tap mt-1.5 self-start rounded-full bg-white px-3 py-1.5 text-xs font-bold text-here"
          >
            {t("Read along")}
          </Link>
        )}
      </div>
    </section>
  );
}

function names(list, t) {
  const n = list.map((m) => m.name);
  return n.length <= 2 ? n.join(t(" and ")) : t("{first} and {n} more", { first: n.slice(0, 2).join(t(", ")), n: n.length - 2 });
}

// Each member's initial sits at their spot on the path through the dunes (the juz you're on).
// Friends already on a later juz sit at the flag with a small "Juz 30" tag; friends on an earlier one sit at the start.
function Track({ members, juz, quarters = [], count }) {
  const { t } = useT();
  const me = members.find((m) => m.isMe);
  const where = (m) => (m.juz > juz ? 100 : m.juz < juz ? 0 : (m.done / m.total) * 100);
  const label = members
    .map((m) => `${m.name}: ${m.juz !== juz ? t("on Juz {n}", { n: m.juz }) : m.done === 0 ? t("not started") : t("at {key}", { key: m.verseKey })}`)
    .join(", ");
  const mine = me ? where(me) : 0;

  return (
    <DuneScene label={`${t("Where each member is in Juz {n}.", { n: juz })} ${label}`} progress={mine} marks={quarters.map((q) => (q / count) * 100)}>
      {/* The juz's quarter marks (the ۞ rub' al-hizb, from the Quran Foundation API) as tiny stars:
          pale ahead, full progress color once you've passed them. */}
      {quarters.map((q) => {
        const at = (q / count) * 100;
        return (
          <svg
            key={q}
            aria-hidden="true"
            width="11"
            height="11"
            viewBox="0 0 24 24"
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${mine >= at ? "text-gold" : "text-goldline"}`}
            style={pathPoint(at)}
          >
            {/* A tiny eight-point star, like the ۞ mark, so it reads as a marker and not as a path dot. */}
            <g fill="currentColor">
              <rect x="5" y="5" width="14" height="14" rx="1.5" />
              <rect x="5" y="5" width="14" height="14" rx="1.5" transform="rotate(45 12 12)" />
            </g>
          </svg>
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
                <bdi dir="ltr">+{extra}</bdi>
              </span>
            )}
            {lead.juz !== juz && (
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-card px-1.5 text-[9px] font-bold text-goldink">
                {t("Juz {n}", { n: lead.juz })}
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

function whereText(m, t) {
  if (m.done === m.total) return `${t("Finished Juz {n}", { n: m.juz })} · ${timeAgo(m.updatedAt, t)}`;
  if (!m.verseKey) return m.lastFinish ? t("Starting Juz {n}", { n: m.juz }) : t("Not started yet");
  if (m.status === "Reading now") return t("Reading now at {key}", { key: m.verseKey });
  return `${t("Stopped at {key}", { key: m.verseKey })} · ${timeAgo(m.updatedAt, t)}`;
}

// One-tap cheers for a friend: preset messages only (no free text), one of each kind a day.
function CheerPicker({ friend, sent, note, onSend }) {
  const [busy, setBusy] = useState(null);
  const { t } = useT();
  return (
    <div className="mb-3 flex flex-col gap-2 rounded-xl bg-lapissoft p-2.5">
      <span className="text-xs font-semibold text-lapisink">{t("Cheer {name} on", { name: friend.name })}</span>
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
              className={`tap min-h-9 rounded-xl border px-3 text-start text-xs font-semibold ${
                done ? "border-lapisline bg-card text-subtle" : "border-lapisline bg-card text-lapisink"
              }`}
            >
              {cheerText(kind, detail, t)}
              {done && ` · ${t("sent today")}`}
            </button>
          );
        })}
      </div>
      {note && <span className="text-[11px] text-lapisink">{note}</span>}
    </div>
  );
}

// Cheers in the circle from the last 2 days, newest first. Ones for you come first and stand out.
// Cheers as small chat bubbles: yours on the right in blue, ones for you in rose, the rest in grey.
function Cheers({ cheers }) {
  const { t } = useT();
  if (!cheers?.length) return null;
  const mine = cheers.filter((c) => c.to.isMe);
  const list = [...mine, ...cheers.filter((c) => !c.to.isMe)].slice(0, 4);
  return (
    <section aria-label={t("Cheers")} className="relative mt-3 overflow-hidden rounded-[20px] bg-cheers px-4 pb-4 pt-4 text-white">
      <TeaArt />
      <span className="relative flex flex-col">
        <span className="font-serif text-[17px]">{t("Cheers")}</span>
        <span className="text-xs text-cheerssub">{mine.length > 0 ? t("{n} for you", { n: mine.length }) : t("Between friends")}</span>
      </span>
      <ul className="relative mt-11 flex flex-col gap-2.5">
        {list.map((c) => {
          const sent = c.from.isMe;
          const bubble = sent
            ? "rounded-[14px_14px_4px_14px] bg-lapisink text-white"
            : c.to.isMe
              ? "rounded-[14px_14px_14px_4px] bg-white text-ink"
              : "rounded-[14px_14px_14px_4px] bg-white/90 text-body";
          return (
            <li key={c.id} className={`flex items-end gap-2 ${sent ? "flex-row-reverse" : ""}`}>
              <Avatar m={c.from} size={26} />
              <span className={`min-w-0 max-w-[75%] px-3 py-1.5 text-[13px] leading-snug ${bubble}`}>
                <span className={`block text-[11px] ${sent ? "text-cheerssub" : "text-lapisink"}`}>
                  {t("{from} to {to}", { from: sent ? t("You") : c.from.name, to: c.to.isMe ? t("you") : c.to.name })}
                </span>
                {cheerText(c.kind, c.detail, t)}
              </span>
              <span className={`flex-shrink-0 pb-1 text-[11px] text-cheerssub ${sent ? "me-auto" : "ms-auto"}`}>{shortAgo(c.created_at, t)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// "20m", "3h", "2d": short times for the cheer bubbles.
function shortAgo(at, t) {
  const min = Math.max(0, Math.round((Date.now() - new Date(at).getTime()) / 60000));
  if (min < 1) return t("now");
  if (min < 60) return t("{n}m", { n: min });
  if (min < 48 * 60) return t("{n}h", { n: Math.round(min / 60) });
  return t("{n}d", { n: Math.round(min / 1440) });
}


// The circle's shared count: every juz anyone has finished, 30 juz = one khatm. Plus who finished a juz
// in the last 24 hours, so the circle can congratulate them.
function Together({ juzRead, recent }) {
  const { t } = useT();
  const khatms = Math.floor(juzRead / 30);
  const toward = juzRead % 30;
  return (
    <section
      aria-label={t(khatms ? "Read together: {n} juz, {toward} of 30 toward the next khatm" : "Read together: {n} juz, {toward} of 30 toward the first khatm", { n: juzRead, toward })}
      className="relative mt-3 flex min-h-[146px] items-start gap-4 overflow-hidden rounded-[20px] bg-khatm px-4 pb-10 pt-4 text-white"
    >
      <KhatmArt />
      <span className="relative">
        <KhatmWheel filled={toward} of={t("of 30 juz")} />
      </span>
      <div className="relative flex min-w-0 max-w-[160px] flex-col gap-0.5 pt-2">
        <span className="font-serif text-[17px] leading-tight">{t("Your circle's khatm")}</span>
        <span className="text-xs text-khatmsub">
          {!juzRead
            ? t("Each juz the circle finishes fills one part. 30 make a khatm.")
            : toward === 0
            ? t("A full khatm, alhamdulillah. The next one starts now.")
            : t("{n} juz to go, together", { n: 30 - toward })}
          {khatms > 0 && ` · ${t(khatms === 1 ? "1 khatm done" : "{n} khatms done", { n: khatms })}`}
        </span>
        {recent?.length > 0 && (
          <ul className="mt-2 flex flex-col gap-1.5">
            {recent.slice(0, 2).map((f) => (
              <li key={`${f.member.id}-${f.juz}`} className="flex items-center gap-1.5 self-start rounded-2xl bg-moon py-1 pl-1 pr-2.5 text-xs leading-snug text-goldink">
                <Avatar m={f.member} size={20} className="border-[1.5px] border-white" />
                <span className="min-w-0">
                  <span className="font-semibold">{f.member.isMe ? t("You") : f.member.name}</span> {t("finished Juz {n}", { n: f.juz })}
                  <span className="opacity-75"> · {ago(f.at, t)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function ago(at, t) {
  const min = Math.round((Date.now() - new Date(at).getTime()) / 60000);
  if (min < 1) return t("just now");
  if (min < 60) return t("{n} min ago", { n: min });
  return t("{n} hr ago", { n: Math.round(min / 60) });
}
