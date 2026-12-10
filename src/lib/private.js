// Private "My day" data, kept ONLY in this browser (localStorage). Never sent to Supabase or the circle.

import { useEffect, useState } from "react";

// Today's date in your own timezone, e.g. "2026-12-10".
export function todayKey(date = new Date()) {
  const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 10);
}

// Today's date key, worked out in the browser after mount (null during server prerender).
// Next.js won't bake "today" into static HTML, so pages wait one render for it.
export function useToday() {
  const [today, setToday] = useState(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the date must come from the browser
    setToday(todayKey());
  }, []);
  return today;
}

// Like useState, but saved in localStorage under `key` (pass null to wait).
// It starts with `initial` and loads the saved value after the page mounts (the server has no localStorage).
export function useStored(key, initial) {
  const [value, setValue] = useState(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!key) return;
    const saved = localStorage.getItem(key);
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only readable after mount */
    if (saved !== null) setValue(JSON.parse(saved));
    else setValue(initial);
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload only when the key changes
  }, [key]);

  useEffect(() => {
    if (loaded && key) localStorage.setItem(key, JSON.stringify(value));
  }, [key, value, loaded]);

  return [value, setValue, loaded];
}

// All saved days (for the morning insight), newest first.
export function savedDays(prefix) {
  return Object.keys(localStorage)
    .filter((k) => k.startsWith(prefix))
    .sort()
    .reverse()
    .map((k) => ({ date: k.slice(prefix.length), ...JSON.parse(localStorage.getItem(k)) }));
}

// Add a value to a list saved in localStorage (no duplicates). Used for days read and tafsir opened.
export function remember(key, value) {
  const list = JSON.parse(localStorage.getItem(key) ?? "[]");
  if (!list.includes(value)) localStorage.setItem(key, JSON.stringify([...list, value]));
}

export const READ_DAYS = "rufaqa:readDays"; // ["2026-12-09", ...] days you read at least one ayah
export const TAFSIR_SEEN = "rufaqa:tafsirSeen"; // ["67:1–5", ...] tafsir passages you opened
