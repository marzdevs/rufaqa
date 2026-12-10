// Everything about circles, members and reading progress (runs in the browser).

import { supabase, ensureUser } from "./supabase";
import { PORTION } from "./portion";

const CURRENT_CIRCLE = "rufaqa:circle";
export const DEMO_CODE = "DEMO";
const READING_NOW_MS = 5 * 60 * 1000; // "Reading now" = moved within the last 5 minutes

export const getCurrentCircleId = () => localStorage.getItem(CURRENT_CIRCLE);
export const setCurrentCircleId = (id) => localStorage.setItem(CURRENT_CIRCLE, id);
export const leaveCurrentCircle = () => localStorage.removeItem(CURRENT_CIRCLE);

export async function createCircle(circleName, myName) {
  await ensureUser();
  const { data, error } = await supabase.rpc("create_circle", { circle_name: circleName, member_name: myName });
  if (error) throw error;
  setCurrentCircleId(data[0].circle_id);
  return data[0];
}

export async function joinCircle(code, myName) {
  await ensureUser();
  const { data, error } = await supabase.rpc("join_circle", { code, member_name: myName });
  if (error) throw new Error(error.message.includes("No circle") ? "No circle with that code. Check it and try again." : error.message);
  setCurrentCircleId(data);
  return data;
}

// The circle, its members, and where each one stopped.
export async function loadCircle(circleId) {
  const user = await ensureUser();
  const [circle, members, progress] = await Promise.all([
    supabase.from("circles").select("id, name, invite_code, portion_start, portion_end").eq("id", circleId).single(),
    supabase.from("circle_members").select("user_id, display_name, joined_at").eq("circle_id", circleId).order("joined_at"),
    supabase.from("progress").select("user_id, verse_key, updated_at").eq("circle_id", circleId),
  ]);
  const error = circle.error || members.error || progress.error;
  if (error) throw error;

  const spots = Object.fromEntries(progress.data.map((p) => [p.user_id, p]));
  return {
    circle: circle.data,
    me: user.id,
    members: members.data.map((m) => describeMember(m, spots[m.user_id], user.id)),
  };
}

// Save your spot. Also used as a heartbeat for "reading now".
export async function saveProgress(circleId, verseKey) {
  const user = await ensureUser();
  const { error } = await supabase.from("progress").upsert({
    circle_id: circleId,
    user_id: user.id,
    verse_key: verseKey,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

// Turn a member + their progress row into what the screens show.
function describeMember(member, spot, myId) {
  const total = PORTION.to - PORTION.from + 1;
  const ayah = spot ? Number(spot.verse_key.split(":")[1]) : null;
  const inPortion = spot && Number(spot.verse_key.split(":")[0]) === PORTION.chapter && ayah >= PORTION.from && ayah <= PORTION.to;
  const done = inPortion ? ayah - PORTION.from + 1 : 0;
  const recent = spot && Date.now() - new Date(spot.updated_at).getTime() < READING_NOW_MS;

  let status = "Not started";
  if (inPortion && done === total) status = "Finished";
  else if (inPortion && recent) status = "Reading now";
  else if (inPortion) status = "Reading";

  return {
    id: member.user_id,
    name: member.display_name,
    isMe: member.user_id === myId,
    initial: member.display_name.trim().charAt(0).toUpperCase() || "?",
    color: colorFor(member.user_id),
    verseKey: inPortion ? spot.verse_key : null,
    updatedAt: spot?.updated_at ?? null,
    done,
    total,
    status,
  };
}

const COLORS = ["#F6D7CC", "#D6E8E6", "#F3E3BF", "#E3DAF2", "#E6DED2", "#DCE8D3"];
function colorFor(id) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}

// "20 min ago", "2 hr ago", "yesterday"
export function timeAgo(iso) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr} hr ago`;
  return hr < 48 ? "yesterday" : `${Math.round(hr / 24)} days ago`;
}
