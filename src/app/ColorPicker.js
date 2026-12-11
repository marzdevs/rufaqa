"use client";

// Pick your color: light shades on the first row, deep shades below.
// `taken` (optional) maps a color id to the name of who has it in this circle: those swatches are locked
// and show that person's initial, because each color belongs to one person per circle.
import { MEMBER_COLORS } from "@/lib/colors";
import { useT } from "@/lib/lang";

export default function ColorPicker({ value, onChange, taken = {}, label = "Your color" }) {
  const { t } = useT();
  return (
    <div role="radiogroup" aria-label={t(label)} className="grid grid-cols-8 gap-x-1.5 gap-y-1">
      {MEMBER_COLORS.map((c) => {
        const on = value === c.id;
        const owner = on ? null : taken[c.id];
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={owner ? t("{color}, taken by {name}", { color: t(c.name), name: owner }) : t(c.name)}
            disabled={Boolean(owner)}
            onClick={() => onChange(c.id)}
            className="flex min-h-11 items-center justify-center"
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold ${owner ? "opacity-45" : ""}`}
              style={{
                background: c.soft,
                color: c.strong,
                boxShadow: on ? `0 0 0 2px var(--card), 0 0 0 4px ${c.strong}` : `inset 0 0 0 1.5px ${c.strong}`,
              }}
            >
              {on ? (
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              ) : owner ? (
                <span aria-hidden="true">{owner.charAt(0).toUpperCase()}</span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
