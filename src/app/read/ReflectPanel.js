"use client";

// Reflect on one ayah. "My circle" posts it to the circle (shows under the ayah and in Circle talk).
// "Just me" saves it to your private journal. The prompt quotes the ayah's real translation
// from the Quran Foundation API; the question is the same fixed one for every ayah (no AI text).
// Signed in with Quran.com? "Also post to QuranReflect" (off by default) shares it there too, publicly,
// under your own account.

import { useState } from "react";
import { postReflection, saveJournalEntry } from "@/lib/circle";
import { useT } from "@/lib/lang";

export default function ReflectPanel({ verse, surahName, circleId, onDone, onCancel }) {
  const [body, setBody] = useState("");
  const [visibility, setVisibility] = useState(circleId ? "circle" : "private");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  // Signed in with Quran.com, with permission to post? The panel only opens after a tap (never on the server),
  // so the cookie is there to read. Signed in before posting was allowed: no checkbox until you sign in again.
  const [connected] = useState(() => typeof document !== "undefined" && document.cookie.split("; ").includes("qf_post=1"));
  const [share, setShare] = useState(false); // also post to QuranReflect
  const [savedAs, setSavedAs] = useState(null); // saved in Rufaqa, but QuranReflect didn't take it
  const { t, ar } = useT();

  const options = [
    ...(circleId ? [{ value: "circle", title: t("My circle"), sub: t("Pinned to this ayah and shown in Circle talk") }] : []),
    { value: "private", title: t("Just me"), sub: t("Saved to your private journal") },
  ];

  async function save(e) {
    e.preventDefault();
    if (savedAs) return onDone(savedAs); // already saved; QuranReflect failed and you tapped Done
    if (!body.trim()) return setError(t("Write a few words first."));
    if (share && body.trim().length < 6) return setError(t("QuranReflect needs at least 6 characters."));
    setBusy(true);
    setError(null);
    try {
      if (visibility === "circle") await postReflection(circleId, verse.key, body);
      else await saveJournalEntry({ circleId, verseKey: verse.key, body, visibility: "private" });
    } catch (err) {
      setError(t(err.message));
      setBusy(false);
      return;
    }
    // Saved in Rufaqa. Now QuranReflect, if you asked; a failure there never loses your reflection.
    if (share) {
      const problem = await postToQuranReflect(verse.key, body);
      if (problem) {
        setSavedAs(visibility);
        setError(t(problem));
        setBusy(false);
        return;
      }
    }
    onDone(visibility);
  }

  return (
    <form onSubmit={save} className="flex flex-col">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] text-muted">
            {surahName} {verse.key}
          </span>
          <h1 className="font-serif text-[31px] leading-tight">{t("Reflect")}</h1>
        </div>
        <button type="button" onClick={onCancel} className="min-h-11 rounded-xl border border-line bg-card px-4 text-sm font-bold text-teal">
          {t("Cancel")}
        </button>
      </div>

      <div className="mt-3.5 flex flex-col gap-1.5 rounded-[18px] border border-lapisline bg-lapissoft px-4 py-3.5">
        <span className="font-serif text-[15px] font-semibold text-lapis">{t("Today's prompt")}</span>
        {ar ? (
          // Arabic: the ayah itself, as the Quran Foundation API gave it.
          <p dir="rtl" lang="ar" className="font-arabic text-[22px] leading-[1.9] text-body">
            {verse.arabic}
          </p>
        ) : (
          <p className="text-[15px] italic leading-snug text-body">&ldquo;{verse.translation}&rdquo;</p>
        )}
        <span className="text-[11px] text-subtle">
          {ar ? `${surahName} ${verse.key}` : `${verse.key} · ${verse.translationName}`}
        </span>
        <span className="mt-1 text-base font-semibold leading-snug">{t("What stayed with you from this ayah?")}</span>
      </div>

      <label className="mt-3 flex flex-col gap-2 rounded-[18px] border border-line bg-card px-4 py-3.5">
        <span className="text-xs text-muted">{t("Your reflection")}</span>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={5}
          maxLength={1000}
          autoFocus
          className="resize-none bg-transparent text-[15px] leading-normal outline-none"
        />
        <span dir="ltr" className="self-end text-[11px] text-subtle">{body.length}/1000</span>
      </label>

      <span className="mt-3.5 font-serif text-[17px] font-semibold text-ink">{t("Who can see this")}</span>
      <div className="mt-2 flex flex-col gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex cursor-pointer items-center gap-3 rounded-[18px] border bg-card px-3.5 py-3 ${
              visibility === o.value ? "border-teal" : "border-line"
            }`}
          >
            <input
              type="radio"
              name="visibility"
              value={o.value}
              checked={visibility === o.value}
              onChange={() => setVisibility(o.value)}
              className="m-0 h-5 w-5 accent-teal"
            />
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold">{o.title}</span>
              <span className="text-xs text-muted">{o.sub}</span>
            </span>
          </label>
        ))}
      </div>

      {connected && (
        <label
          className={`mt-2 flex cursor-pointer items-center gap-3 rounded-[18px] border bg-card px-3.5 py-3 ${share ? "border-teal" : "border-line"}`}
        >
          <input
            type="checkbox"
            checked={share}
            disabled={Boolean(savedAs)}
            onChange={(e) => setShare(e.target.checked)}
            className="m-0 h-5 w-5 flex-shrink-0 accent-teal"
          />
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold">{t("Also post to QuranReflect")}</span>
            <span className="text-xs text-muted">{t("Public, under your Quran.com account, on this ayah")}</span>
          </span>
        </label>
      )}

      {error && <p role="alert" className="mt-3 text-sm text-coral">{error}</p>}
      <button disabled={busy} className="mt-3.5 min-h-[50px] rounded-xl bg-teal text-[15px] font-bold text-white disabled:opacity-60">
        {busy ? t("Saving…") : savedAs ? t("Done") : t("Save reflection")}
      </button>
    </form>
  );
}

// Returns null when posted, or the message to show.
async function postToQuranReflect(verseKey, body) {
  try {
    const res = await fetch("/api/quran-reflect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verseKey, body }),
      signal: AbortSignal.timeout(20000),
    });
    if (res.ok) return null;
    const { error } = await res.json().catch(() => ({}));
    if (error === "scope" || error === "not_connected") {
      return "Saved in Rufaqa. To post on QuranReflect, sign out of Quran.com on your profile and sign in again.";
    }
    return "Saved in Rufaqa, but QuranReflect didn't take it. You can post it there later.";
  } catch {
    return "Saved in Rufaqa, but QuranReflect didn't take it. You can post it there later.";
  }
}
