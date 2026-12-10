"use client";

// One reflection: who wrote it, which ayah, the text, and "Benefited".
// Used in the reader (under each ayah) and in Circle talk.

import { useState } from "react";
import { setBenefited, deleteReflection, timeAgo } from "@/lib/circle";

export default function ReflectionCard({ r, showVerse = true, onChange }) {
  const [benefited, setB] = useState({ on: r.iBenefited, count: r.benefited });
  const [busy, setBusy] = useState(false);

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
    if (!confirm("Delete this reflection? Your circle won't see it anymore.")) return;
    setBusy(true);
    await deleteReflection(r.id).catch(() => setBusy(false));
    onChange?.();
  }

  return (
    <article className="flex flex-col gap-2 rounded-[18px] border border-line bg-white px-4 py-3.5">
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
          {r.isMe && " (you)"}
        </span>
        <span className="text-[11px] text-[#6B7C80]">{timeAgo(r.created_at)}</span>
        {showVerse && (
          <span className="ml-auto rounded-full border border-[#BFDAD7] px-2 py-0.5 text-[11px] font-bold text-teal">
            {r.verse_key ?? "Today's portion"}
          </span>
        )}
      </div>
      {r.title && <span className="text-[15px] font-bold">{r.title}</span>}
      <p className="whitespace-pre-line text-sm leading-normal text-[#2E4B52]">{r.body}</p>
      <div className="flex gap-2">
        <button
          onClick={toggle}
          aria-pressed={benefited.on}
          className={`min-h-[34px] rounded-full border px-3 text-xs font-semibold ${
            benefited.on ? "border-teal bg-[#E3F0EE] text-teal" : "border-line bg-sand text-ink"
          }`}
        >
          Benefited{benefited.count > 0 && ` · ${benefited.count}`}
        </button>
        {r.isMe && (
          <button
            onClick={remove}
            disabled={busy}
            className="min-h-[34px] rounded-full border border-line bg-sand px-3 text-xs font-semibold text-muted"
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
