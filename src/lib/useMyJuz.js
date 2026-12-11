"use client";

// Which juz you're on in your circle and how far you've read. null while loading or if you have no circle.

import { useEffect, useState } from "react";
import { getCurrentCircleId, loadCircle } from "./circle";
import { juzLabel } from "./quranIndex";

export function useMyJuz() {
  const [mine, setMine] = useState(null);
  useEffect(() => {
    const id = getCurrentCircleId();
    if (!id) return;
    loadCircle(id)
      .then(({ circle, members, index }) => {
        const me = members.find((m) => m.isMe);
        if (me) setMine({ ...me, circleName: circle.name, label: juzLabel(index, me.juz), labelAr: juzLabel(index, me.juz, true) });
      })
      .catch(() => {});
  }, []);
  return mine;
}
