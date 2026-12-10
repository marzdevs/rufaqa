"use client";

// Pick your color: one swatch per palette color. `taken` (optional) shows who in the circle already has it.
import { MEMBER_COLORS } from "@/lib/colors";

export default function ColorPicker({ value, onChange, taken = {}, label = "Your color" }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-8 gap-1.5">
      {MEMBER_COLORS.map((c) => {
        const on = value === c.id;
        const others = taken[c.id] ?? [];
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={others.length ? `${c.name}, also ${others.join(", ")}` : c.name}
            onClick={() => onChange(c.id)}
            className="flex min-h-11 flex-col items-center justify-center gap-0.5"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full"
              style={{ background: c.soft, boxShadow: on ? `0 0 0 2px var(--card), 0 0 0 4px ${c.strong}` : `inset 0 0 0 1.5px ${c.strong}` }}
            >
              {on && (
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={c.strong} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              )}
            </span>
            <span aria-hidden="true" className="h-3 text-[9px] font-semibold leading-3 text-subtle">
              {others.length ? others.map((n) => n.charAt(0)).join("") : ""}
            </span>
          </button>
        );
      })}
    </div>
  );
}
