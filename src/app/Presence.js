"use client";

// While any Rufaqa page is open and on screen, tell your circle "I'm here" once a minute.

import { useEffect } from "react";
import { getCurrentCircleId, touchPresence } from "@/lib/circle";

export default function Presence() {
  useEffect(() => {
    function ping() {
      const id = getCurrentCircleId();
      if (id && document.visibilityState === "visible") touchPresence(id).catch(() => {});
    }
    ping();
    const timer = setInterval(ping, 60 * 1000);
    document.addEventListener("visibilitychange", ping); // back on the tab: show up right away
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", ping);
    };
  }, []);
  return null;
}
