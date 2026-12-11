"use client";

// Eight glasses that fill with water when tapped. Used on My day and on Iftar to suhoor;
// both read and save the same "water" count for today.

import { GLASSES } from "@/lib/day";
import { useT } from "@/lib/lang";

const GLASS = "polygon(0 0, 100% 0, 86% 100%, 14% 100%)"; // a glass, wider at the top

export default function WaterGlasses({ water, onChange }) {
  const { t } = useT();
  return (
    <div className="grid grid-cols-8 gap-1.5">
      {Array.from({ length: GLASSES }, (_, i) => {
        const full = i < water;
        return (
          <button
            key={i}
            // Tap glass 3 to have 3. Tap the last full one again to take it back.
            onClick={() => onChange(water === i + 1 ? i : i + 1)}
            aria-label={t(i ? "{n} glasses" : "1 glass", { n: i + 1 })}
            aria-pressed={full}
            className="flex h-12 items-stretch justify-center"
          >
            <span className="relative block w-full max-w-[34px] bg-[#5AA6C8]" style={{ clipPath: GLASS }}>
              <span className="absolute inset-[2px] block overflow-hidden bg-card" style={{ clipPath: GLASS }}>
                <span
                  className="absolute inset-x-0 bottom-0 block bg-[#7FC1DE] transition-[height] duration-300 ease-out"
                  style={{ height: full ? "82%" : "0%" }}
                />
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
