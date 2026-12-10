"use client";

// First screen: your name, then create a circle, join with a code, or try the demo circle.

import { useEffect, useState } from "react";
import { createCircle, joinCircle, DEMO_CODE } from "@/lib/circle";

const NAME_KEY = "rufaqa:name";

export default function Welcome({ onJoined }) {
  const [name, setName] = useState("");
  const [mode, setMode] = useState(null); // null | "create" | "join"
  const [circleName, setCircleName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Remember your name, and pre-fill the code from an invite link like /?join=AB12CD
    const join = new URLSearchParams(window.location.search).get("join");
    /* eslint-disable react-hooks/set-state-in-effect -- browser-only values, read after mount */
    setName(localStorage.getItem(NAME_KEY) ?? "");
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
      const id = await action();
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
    run(async () => (await createCircle(circleName, name)).circle_id);
  };
  const join = (e) => {
    e.preventDefault();
    if (!code.trim()) return setError("Enter the invite code from your friend.");
    run(() => joinCircle(code, name));
  };
  const demo = () => run(() => joinCircle(DEMO_CODE, name));

  return (
    <main className="flex flex-col gap-6">
      <header className="flex flex-col gap-2 pt-6">
        <span className="text-sm text-muted">Read, understand and reflect together</span>
        <h1 className="font-serif text-[40px] leading-none">Rufaqa</h1>
        <p className="text-[15px] leading-relaxed text-[#2E4B52]">
          A small circle of friends reading the same portion each day. See where everyone stopped, and reflect on the
          ayat together.
        </p>
      </header>

      <label className="flex flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-[0.1em] text-muted">Your name</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder="Your first name"
          className="min-h-12 rounded-2xl border border-line bg-white px-4 text-base outline-none focus:border-teal"
        />
      </label>

      <button
        onClick={demo}
        disabled={busy}
        className="min-h-14 rounded-full bg-teal text-base font-bold text-white disabled:opacity-60"
      >
        Try the demo circle
      </button>

      <div className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-4">
        <div className="grid grid-cols-2 gap-2">
          {[
            ["create", "Start a circle"],
            ["join", "Join with a code"],
          ].map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`min-h-11 rounded-full text-sm font-bold ${
                mode === m ? "bg-ink text-white" : "border border-line text-teal"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "create" && (
          <form onSubmit={create} className="flex flex-col gap-2">
            <input
              value={circleName}
              onChange={(e) => setCircleName(e.target.value)}
              maxLength={60}
              placeholder="Circle name, e.g. Sisters' circle"
              aria-label="Circle name"
              className="min-h-12 rounded-2xl border border-line px-4 text-base outline-none focus:border-teal"
            />
            <button disabled={busy} className="min-h-12 rounded-full bg-coral font-bold text-white disabled:opacity-60">
              Create circle
            </button>
          </form>
        )}

        {mode === "join" && (
          <form onSubmit={join} className="flex flex-col gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={12}
              placeholder="Invite code, e.g. AB12CD"
              aria-label="Invite code"
              className="min-h-12 rounded-2xl border border-line px-4 font-mono text-base tracking-widest outline-none focus:border-teal"
            />
            <button disabled={busy} className="min-h-12 rounded-full bg-coral font-bold text-white disabled:opacity-60">
              Join circle
            </button>
          </form>
        )}
      </div>

      {error && <p className="text-sm text-coral" role="alert">{error}</p>}
      <p className="text-center text-xs text-[#6B7C80]">No sign-up needed. Your circle only sees your name and reading spot.</p>
    </main>
  );
}
