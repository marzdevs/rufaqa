// Everything about circles, members and reading progress (runs in the browser).

import { supabase, ensureUser } from "./supabase";
import { PORTION } from "./portion";

const CURRENT_CIRCLE = "rufaqa:circle";
export const DEMO_CODE = "DEMO";
export const CIRCLE_GONE = "CIRCLE_GONE";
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
    supabase.from("circles").select("id, name, invite_code, portion_start, portion_end").eq("id", circleId).maybeSingle(),
    supabase.from("circle_members").select("user_id, display_name, joined_at").eq("circle_id", circleId).order("joined_at"),
    supabase.from("progress").select("user_id, verse_key, updated_at").eq("circle_id", circleId),
  ]);
  const error = circle.error || members.error || progress.error;
  if (error) throw error;
  // The circle was deleted, or you're no longer a member: let the screen send you back to the start.
  if (!circle.data) throw new Error(CIRCLE_GONE);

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

// ---------- Reflections ----------

// All reflections in the circle (newest first), with author, "Benefited" count and whether you benefited.
export async function loadReflections(circleId) {
  const user = await ensureUser();
  const [refl, members] = await Promise.all([
    supabase
      .from("reflections")
      .select("id, user_id, verse_key, title, body, created_at")
      .eq("circle_id", circleId)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("circle_members").select("user_id, display_name").eq("circle_id", circleId),
  ]);
  if (refl.error || members.error) throw refl.error || members.error;

  const ids = refl.data.map((r) => r.id);
  const benefits = ids.length
    ? await supabase.from("reflection_benefits").select("reflection_id, user_id").in("reflection_id", ids)
    : { data: [] };
  if (benefits.error) throw benefits.error;

  const names = Object.fromEntries(members.data.map((m) => [m.user_id, m.display_name]));
  return refl.data.map((r) => {
    const mine = benefits.data.filter((b) => b.reflection_id === r.id);
    const name = names[r.user_id] ?? "Former member";
    return {
      ...r,
      name,
      isMe: r.user_id === user.id,
      initial: name.charAt(0).toUpperCase(),
      color: colorFor(r.user_id),
      benefited: mine.length,
      iBenefited: mine.some((b) => b.user_id === user.id),
    };
  });
}

export async function postReflection(circleId, verseKey, body, title = null) {
  const user = await ensureUser();
  const { error } = await supabase
    .from("reflections")
    .insert({ circle_id: circleId, user_id: user.id, verse_key: verseKey, title: title?.trim() || null, body: body.trim() });
  if (error) throw error;
}

export async function deleteReflection(id) {
  const { error } = await supabase.from("reflections").delete().eq("id", id);
  if (error) throw error;
}

export async function setBenefited(reflectionId, on) {
  const user = await ensureUser();
  const { error } = on
    ? await supabase.from("reflection_benefits").insert({ reflection_id: reflectionId, user_id: user.id })
    : await supabase.from("reflection_benefits").delete().eq("reflection_id", reflectionId).eq("user_id", user.id);
  if (error && error.code !== "23505") throw error; // 23505 = already benefited (double tap)
}

// ---------- Journal ----------

export async function saveJournalEntry({ circleId = null, verseKey = null, title = null, body, visibility = "private" }) {
  const user = await ensureUser();
  const { error } = await supabase
    .from("journal_entries")
    // Private notes aren't tied to a circle; only entries shared with a circle store it.
    .insert({ user_id: user.id, circle_id: visibility === "circle" ? circleId : null, verse_key: verseKey, title, body: body.trim(), visibility });
  if (error) throw error;
}

// Your journal = your private notes + everything you shared with your circle, newest first.
export async function loadMyJournal() {
  const user = await ensureUser();
  const [notes, shared] = await Promise.all([
    supabase.from("journal_entries").select("id, verse_key, title, body, visibility, created_at").eq("user_id", user.id),
    supabase.from("reflections").select("id, verse_key, title, body, created_at").eq("user_id", user.id),
  ]);
  if (notes.error || shared.error) throw notes.error || shared.error;
  return [
    ...notes.data.map((n) => ({ ...n, kind: "note" })),
    ...shared.data.map((r) => ({ ...r, kind: "reflection", visibility: "circle" })),
  ].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function deleteJournalEntry(id) {
  const { error } = await supabase.from("journal_entries").delete().eq("id", id);
  if (error) throw error;
}
