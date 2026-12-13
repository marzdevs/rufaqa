"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getCurrentCircleId } from "@/lib/circle";
import Welcome from "./Welcome";
import CircleHome from "./CircleHome";
import LoadingScreen from "./LoadingScreen";

export default function HomeApp() {
  const [circleId, setCircleId] = useState(undefined); // undefined = still checking
  const leave = useCallback(() => setCircleId(null), []); // stable, so Circle home doesn't reload in a loop

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setCircleId(getCurrentCircleId());
  }, []);

  if (!supabase) {
    return <p className="text-sm text-coral">Supabase isn&apos;t set up yet: add the NEXT_PUBLIC_SUPABASE_* values.</p>;
  }
  if (circleId === undefined) return <LoadingScreen />;
  if (!circleId) return <Welcome onJoined={setCircleId} />;
  return <CircleHome circleId={circleId} onLeave={leave} />;
}
