"use client";

// One reflection: who wrote it, which ayah, the text, and "Benefited".
// Used in the reader (under each ayah) and in Circle talk.

import { useState } from "react";
import { setBenefited, deleteReflection, timeAgo } from "@/lib/circle";
import { useT } from "@/lib/lang";

export default function ReflectionCard({ r, showVerse = true, onChange }) {
  const [benefited, setB] = useState({ on: r.iBenefited, count: r.benefited });
  const [busy, setBusy] = useState(false);
  const { t } = useT();

  async function toggle() {
    const on = !benefited.on;
    setB({ on, count: benefited.count + (on ? 1 : -1) }); // update right away, save in the background
    try {
      await setBenefited(r.id, on);
    } catch {
      setB(benefited); // put it back if saving failed
    }
  }

  async function remove() {
    if (!confirm(t("Delete this reflection? Your circle won't see it anymore."))) return;
    setBusy(true);
    await deleteReflection(r.id).catch(() => setBusy(false));
    onChange?.();
  }

  return (
    <article className="flex flex-col gap-2 rounded-[18px] border border-line bg-card px-4 py-3.5 shadow-[0_1px_0_var(--line)]">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex h-[30px] w-[30px] flex-shrink-0 items-center justify-center rounded-full text-xs font-bold"
          style={{ background: r.color }}
        >
          {r.initial}
        </span>
        <span className="text-sm font-semibold">
          {r.name}
          {r.isMe && ` ${t("(you)")}`}
        </span>
        <span className="text-[11px] text-subtle">{timeAgo(r.created_at, t)}</span>
        {showVerse && (
          <span className="ms-auto rounded-full bg-tealsoft px-2 py-0.5 text-[11px] font-bold text-teal">
            {r.verse_key ?? t("Circle note")}
          </span>
        )}
      </div>
      {r.title && <span className="text-[15px] font-bold">{r.title}</span>}
      {/* A friend's words: set off with a lapis margin line, like a note beside the text. */}
      <p
        dir="auto"
        className="whitespace-pre-line border-s-[3px] border-lapis ps-3 text-sm leading-relaxed text-body"
        style={r.dot ? { borderColor: r.dot } : undefined}
      >
        {r.body}
      </p>
      <div className="flex gap-2">
        <button
          onClick={toggle}
          aria-pressed={benefited.on}
          className={`min-h-[34px] rounded-full px-3.5 text-xs font-bold ${
            benefited.on ? "bg-lapis text-white" : "bg-lapissoft text-lapisink"
          }`}
        >
          {t("Benefited")}{benefited.count > 0 && ` · ${benefited.count}`}
        </button>
        {r.isMe && (
          <button
            onClick={remove}
            disabled={busy}
            className="min-h-[34px] rounded-full px-3 text-xs font-semibold text-muted"
          >
            {t("Delete")}
          </button>
        )}
      </div>
    </article>
  );
}
