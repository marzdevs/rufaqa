"use client";

// The first thing you see while Rufaqa checks your circle: the name, centered, with a quiet line under it.
// The soft pulse stops with Reduce motion (globals.css turns all animations off).

import { useT } from "@/lib/lang";

export default function LoadingScreen({ label = "Loading…" }) {
  const { t, ar } = useT();
  return (
    <div role="status" className="flex min-h-[70vh] flex-col items-center justify-center gap-2 text-center">
      <span className="animate-pulse font-serif text-[34px] font-semibold leading-none text-teal">{ar ? "رُفَقاء" : "Rufaqa"}</span>
      <span className="text-sm text-muted">{t(label)}</span>
    </div>
  );
}
