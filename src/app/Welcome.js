"use client";

// First screen: your name, then create a circle, join with a code, or try the demo circle.

import { useEffect, useState } from "react";
import { createCircle, joinCircle, setMyColor, DEMO_CODE } from "@/lib/circle";
import { MEMBER_COLORS, isMemberColor } from "@/lib/colors";
import ColorPicker from "./ColorPicker";
import DuneScene, { pathPoint, useDayPhase } from "./DuneScene";
import { LangSwitch } from "./LangRoot";
import { useT } from "@/lib/lang";

const NAME_KEY = "rufaqa:name";
const SKY = 46; // extra sky on the welcome card: a taller, rounder arch than Circle home's
const COLOR_KEY = "rufaqa:color";

export default function Welcome({ onJoined }) {
  const { t, ar } = useT();
  const [name, setName] = useState("");
  const [color, setColor] = useState(null); // your color: with your name, how your circle sees you
  const [mode, setMode] = useState(null); // null | "create" | "join"
  const [circleName, setCircleName] = useState("");
  const [startJuz, setStartJuz] = useState(1);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Remember your name, and pre-fill the code from an invite link like /?join=AB12CD
    const join = new URLSearchParams(window.location.search).get("join");
    /* eslint-disable react-hooks/set-state-in-effect -- browser-only values, read after mount */
    setName(localStorage.getItem(NAME_KEY) ?? "");
    const saved = localStorage.getItem(COLOR_KEY);
    setColor(isMemberColor(saved) ? saved : MEMBER_COLORS[Math.floor(Math.random() * MEMBER_COLORS.length)].id);
    if (join) {
      setCode(join.toUpperCase());
      setMode("join");
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  async function run(action) {
    if (!name.trim()) return setError("Add your name first, so your circle knows who you are.");
    setBusy(true);
    setError(null);
    try {
      localStorage.setItem(NAME_KEY, name.trim());
      if (color) localStorage.setItem(COLOR_KEY, color);
      const id = await action();
      if (color) await setMyColor(id, color).catch(() => {}); // your color in this circle
      window.history.replaceState(null, "", "/");
      onJoined(id);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const create = (e) => {
    e.preventDefault();
    if (!circleName.trim()) return setError("Give your circle a name.");
    run(async () => (await createCircle(circleName, name, startJuz)).circle_id);
  };
  const join = (e) => {
    e.preventDefault();
    if (!code.trim()) return setError("Enter the invite code from your friend.");
    run(() => joinCircle(code, name));
  };
  const demo = () => run(() => joinCircle(DEMO_CODE, name));

  return (
    // Phones: one column. Computers: two columns (the idea on one side, your name and the buttons on the
    // other), so the whole screen fits without scrolling.
    <main className="flex flex-col gap-6 lg:mx-auto lg:grid lg:min-h-[calc(100dvh-4rem)] lg:w-full lg:max-w-[980px] lg:grid-cols-2 lg:items-center lg:gap-x-14">
      <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2 pt-2">
        {/* English or Arabic, chosen before anything else */}
        <LangSwitch className="self-start" />
        <span className="text-sm text-muted">{t("Read, understand and reflect together")}</span>
        <h1 className="font-serif text-[40px] leading-none">{ar ? "رُفَقاء" : "Rufaqa"}</h1>
        <p className="text-[15px] leading-relaxed text-body">
          {t("A small circle of friends reading the Quran together, one juz at a time. See where everyone stopped, who is reading now, and reflect on the ayat together.")}
        </p>
      </header>

      <TrackPreview />
      </div>

      <div className="flex flex-col gap-6">
      <label className="flex flex-col gap-2">
        <span className="font-serif text-[17px] text-ink">{t("Your name")}</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder={t("Your first name")}
          className="min-h-12 rounded-2xl border border-line bg-card px-4 text-base outline-none focus:border-teal"
        />
      </label>

      <div className="-mt-2 flex flex-col gap-1.5">
        <span className="flex items-center gap-2 font-serif text-[17px] text-ink">
          {t("Your color")}
          {color && (
            <span
              aria-hidden="true"
              className="flex h-6 w-6 items-center justify-center rounded-full font-sans text-[11px] font-bold"
              style={{ background: MEMBER_COLORS.find((c) => c.id === color).soft }}
            >
              {(name.trim().charAt(0) || "?").toUpperCase()}
            </span>
          )}
        </span>
        <ColorPicker value={color} onChange={setColor} />
        <span className="text-xs text-muted">{t("Your circle sees you by your name and this color. If someone already has it, you get its other shade. Change it any time in your profile.")}</span>
      </div>

      <button
        onClick={demo}
        disabled={busy}
        className="min-h-14 rounded-xl bg-teal text-base font-bold text-white disabled:opacity-60"
      >
        {t("Try the demo circle")}
      </button>

      <div className="flex flex-col gap-3 rounded-3xl border border-line bg-card p-4">
        <div className="grid grid-cols-2 gap-2">
          {[
            ["create", "Start a circle"],
            ["join", "Join with a code"],
          ].map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`min-h-11 rounded-xl text-sm font-bold ${
                mode === m ? "bg-ink text-white" : "border border-line text-teal"
              }`}
            >
              {t(label)}
            </button>
          ))}
        </div>

        {mode === "create" && (
          <form onSubmit={create} className="flex flex-col gap-2">
            <input
              value={circleName}
              onChange={(e) => setCircleName(e.target.value)}
              maxLength={60}
              placeholder={t("Circle name, e.g. Sisters' circle")}
              aria-label={t("Circle name")}
              className="min-h-12 rounded-2xl border border-line px-4 text-base outline-none focus:border-teal"
            />
            <label className="flex items-center justify-between gap-3 rounded-2xl border border-line px-4 py-1.5 text-sm">
              <span className="text-muted">{t("Start reading from")}</span>
              <select
                value={startJuz}
                onChange={(e) => setStartJuz(Number(e.target.value))}
                className="min-h-10 rounded-xl bg-sand px-3 font-semibold text-ink"
              >
                {Array.from({ length: 30 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {t("Juz {n}", { n: i + 1 })}
                  </option>
                ))}
              </select>
            </label>
            <p className="px-1 text-xs text-subtle">{t("Everyone reads at their own pace and moves on to the next juz when they finish.")}</p>
            <button disabled={busy} className="min-h-12 rounded-xl bg-lapis font-bold text-white disabled:opacity-60">
              {t("Create circle")}
            </button>
          </form>
        )}

        {mode === "join" && (
          <form onSubmit={join} className="flex flex-col gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={12}
              placeholder={t("Invite code, e.g. AB12CD")}
              aria-label={t("Invite code")}
              className="min-h-12 rounded-2xl border border-line px-4 font-mono text-base tracking-widest outline-none focus:border-teal"
            />
            <button disabled={busy} className="min-h-12 rounded-xl bg-lapis font-bold text-white disabled:opacity-60">
              {t("Join circle")}
            </button>
          </form>
        )}
      </div>

      {error && <p className="text-sm text-coral" role="alert">{t(error)}</p>}
      <div className="flex flex-col items-center gap-3">
        <p className="text-center text-xs text-subtle">{t("No sign-up needed. Your circle only sees your name and reading spot.")}</p>
        {/* Waitlist for the future phone app (a Tally form; Rufaqa stores nothing here). */}
        <a
          href="https://tally.so/r/laNzgV"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line bg-card px-4 text-center text-sm font-semibold text-teal"
        >
          {t("Phone app coming soon: join the beta list")}
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" className="flip-rtl shrink-0 stroke-teal" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
        </a>
      </div>
      </div>
    </main>
  );
}

// A small picture of the idea: friends' initials at their spots on a path through the dunes (today's juz).
// Like the Circle home hero, the card is the arch itself: the caption sits on the front dune's color.
function TrackPreview() {
  const { t } = useT();
  const phase = useDayPhase();
  const people = [
    { i: "S", at: 100, bg: "#F3E3BF" },
    { i: "A", at: 78, bg: "#D6E8E6" },
    { i: "H", at: 46, bg: "#E3DAF2", live: true },
    { i: "You", at: 20, bg: "#F6D7CC", me: true },
  ];
  return (
    <figure data-sky={phase} className="overflow-hidden rounded-[22px] text-sceneink">
      <DuneScene label={t("Illustration: four friends' initials along a path through the dunes, one of them reading now")} progress={20} sky={SKY}>
        {people.map((p) => (
          <span
            key={p.i}
            aria-hidden="true"
            className={`absolute flex h-7 -translate-x-1/2 -translate-y-[calc(100%+3px)] items-center justify-center rounded-full border-[2.5px] font-bold text-ink ${
              p.me ? "z-10 w-auto px-1.5 text-[10px]" : "w-7 text-[11px]"
            } ${p.live ? "border-live" : "border-card"}`}
            style={{ ...pathPoint(p.at, SKY), background: p.bg }}
          >
            {p.me ? t("You") : p.i}
          </span>
        ))}
      </DuneScene>
      <figcaption className="-mt-px flex flex-col gap-1 bg-dune3 px-4 pb-4 pt-1">
        <span className="flex items-baseline justify-between">
          <span className="font-serif text-[19px]">{t("Juz {n}", { n: 29 })}</span>
          <span className="text-xs text-scenesub">{t("Reading together")}</span>
        </span>
        <span className="flex items-center gap-1.5 text-xs text-scenesub">
          <span className="h-2 w-2 rounded-full bg-live" />
          {t("See where each friend stopped, and who is reading right now.")}
        </span>
      </figcaption>
    </figure>
  );
}
