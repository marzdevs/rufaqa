"use client";

// "Quran.com" on your profile: connect your Quran ID so reading in Rufaqa continues on Quran.com
// (your place in "Continue reading" and your streak). Optional: Rufaqa works the same without it.

import { useEffect, useState } from "react";
import { useT } from "@/lib/lang";

const MESSAGES = {
  connected: "Connected. Your reading here now continues on Quran.com.",
  cancelled: "Sign-in was cancelled. Nothing changed.",
  expired: "That sign-in took too long or was opened twice. Please try again.",
  failed: "Couldn't connect to Quran.com. Please try again.",
  unavailable: "Quran.com sign-in isn't available right now.",
};

export default function QuranConnect() {
  const [me, setMe] = useState(null); // { available, connected, name, streak }
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const { t } = useT();

  useEffect(() => {
    // Back from Quran.com: show what happened once, then tidy the address bar.
    const params = new URLSearchParams(window.location.search);
    const result = params.get("quran");
    if (result) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only readable after mount
      setNote(MESSAGES[result] ?? null);
      params.delete("quran");
      window.history.replaceState(null, "", window.location.pathname + (params.size ? `?${params}` : ""));
    }
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    fetch(`/api/quran-me?tz=${encodeURIComponent(tz)}`)
      .then((r) => r.json())
      .then(setMe)
      .catch(() => setMe({ available: false, connected: false }));
  }, []);

  async function disconnect() {
    setBusy(true);
    await fetch("/auth/quran/logout", { method: "POST" }).catch(() => {});
    setMe((m) => ({ ...m, connected: false, name: null, streak: null }));
    setNote(t("Disconnected. Rufaqa no longer updates your Quran.com reading."));
    setBusy(false);
  }

  if (!me || !me.available) return null;

  return (
    <section aria-label="Quran.com" className="mt-4 flex flex-col gap-2 rounded-[18px] border border-line bg-card p-3.5">
      <div className="flex flex-col">
        <span className="text-sm font-semibold">Quran.com</span>
        {me.connected ? (
          <span className="text-xs text-muted">
            {me.name ? t("Connected as {name}", { name: me.name }) : t("Connected")}
            {me.streak != null && ` · ${t("{n}-day streak on Quran.com", { n: me.streak })}`}
          </span>
        ) : (
          <span className="text-xs text-muted">
            {t("Sign in with your Quran ID so reading here continues on Quran.com: your place in Continue reading, and your streak. Optional.")}
          </span>
        )}
      </div>
      {me.connected ? (
        <button
          onClick={disconnect}
          disabled={busy}
          className="min-h-11 rounded-xl border border-line bg-card text-sm font-bold text-teal disabled:opacity-50"
        >
          {t("Disconnect")}
        </button>
      ) : (
        <a href="/auth/quran/login" className="flex min-h-11 items-center justify-center rounded-xl bg-teal text-sm font-bold text-white">
          {t("Sign in with Quran.com")}
        </a>
      )}
      {note && <p role="status" className="text-xs text-body">{t(note)}</p>}
    </section>
  );
}
