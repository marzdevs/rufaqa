"use client";

// The app's language: English (default) or Arabic, chosen by each person and saved on their device.
// English text stays written in each screen; t("...") returns it unchanged in English, and looks it up
// in ./ar.js in Arabic. A phrase missing from ar.js simply shows in English, so nothing is ever blank.
// Quran text, translation and tafsir never go through t(): they come only from the Quran Foundation API.

import { useCallback, useSyncExternalStore } from "react";
import AR from "./ar";

const KEY = "rufaqa:lang";
const EVENT = "rufaqa:lang";

function read() {
  try {
    return localStorage.getItem(KEY) === "ar" ? "ar" : "en";
  } catch {
    return "en";
  }
}

function subscribe(onChange) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange); // another tab changed it
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// The language right now, for plain helpers outside components (use it only after mount).
export const currentLang = read;

export function setLang(lang) {
  localStorage.setItem(KEY, lang === "ar" ? "ar" : "en");
  window.dispatchEvent(new Event(EVENT));
}

// Fill {name} placeholders: fill("Stopped at {key}", { key: "67:9" }) -> "Stopped at 67:9".
function fill(text, vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export function translate(lang, text, vars) {
  return fill(lang === "ar" ? AR[text] ?? text : text, vars);
}

// In a component: const { t, lang, ar } = useT();  then  t("Here now")  or  t("Stopped at {key}", { key })
// The server and the first render are always English, so pages hydrate cleanly; Arabic follows at once.
export function useT() {
  const lang = useSyncExternalStore(subscribe, read, () => "en");
  const t = useCallback((text, vars) => translate(lang, text, vars), [lang]);
  return { t, lang, ar: lang === "ar" };
}
