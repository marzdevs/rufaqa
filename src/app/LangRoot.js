"use client";

// Sets <html lang> and <html dir> from the chosen language, so Arabic reads right to left.
// English keeps lang="en" and left to right, exactly as before.

import { useEffect } from "react";
import { setLang, useT } from "@/lib/lang";

export default function LangRoot() {
  const { lang } = useT();
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  return null;
}

// A small English / العربية switch, used on the first screen and on your profile.
export function LangSwitch({ className = "" }) {
  const { t, lang } = useT();
  return (
    <div role="group" aria-label={t("Language")} className={`inline-flex rounded-xl bg-chip p-1 ${className}`}>
      {[
        ["en", "English"],
        ["ar", "العربية"],
      ].map(([code, label]) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className={`min-h-11 rounded-lg px-4 text-sm font-semibold ${lang === code ? "bg-card text-ink shadow-sm" : "text-muted"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
