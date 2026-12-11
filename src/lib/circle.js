// Everything about circles, members and reading progress (runs in the browser).

import { translate } from "./lang";
import { supabase, ensureUser } from "./supabase";
import { doneInJuz, loadQuranIndex } from "./quranIndex";
import { assignColors, isMemberColor } from "./colors";

const CURRENT_CIRCLE = "rufaqa:circle";
export const DEMO_CODE = "DEMO";
export const CIRCLE_GONE = "CIRCLE_GONE";
const HERE_NOW_MS = 2 * 60 * 1000;
const READING_NOW_MS = 5 * 60 * 1000; // "Reading now" = moved within the last 5 minutes

export const getCurrentCircleId = () => localStorage.getItem(CURRENT_CIRCLE);
export const setCurrentCircleId = (id) => localStorage.setItem(CURRENT_CIRCLE, id);
export const leaveCurrentCircle = () => localStorage.removeItem(CURRENT_CIRCLE);

export async function createCircle(circleName, myName, startJuz = 1) {
  await ensureUser();
  const { data, error } = await supabase.rpc("create_circle", { circle_name: circleName, member_name: myName, start_juz: startJuz });
  if (error) throw error;
  setCurrentCircleId(data[0].circle_id);
  return data[0];
}

export async function joinCircle(code, myName) {
  await ensureUser();
  const { data, error } = await supabase.rpc("join_circle", { code, member_name: myName });
  if (error) {
    if (error.message.includes("No circle")) throw new Error("No circle with that code. Check it and try again.");
    if (error.message.includes("can't join")) throw new Error("You can't join this circle. Ask the person who invited you.");
    throw new Error(error.message);
  }
  setCurrentCircleId(data);
  return data;
}

// The circle, its members, which juz each one is on and how far they've read.
// Members are sorted by how far they've read (furthest first).
export async function loadCircle(circleId) {
  const user = await ensureUser();
  const [circle, members, progress, finishes, index] = await Promise.all([
    supabase.from("circles").select("id, name, invite_code, juz, created_by").eq("id", circleId).maybeSingle(),
    supabase.from("circle_members").select("user_id, display_name, joined_at, color").eq("circle_id", circleId).order("joined_at"),
    supabase.from("progress").select("user_id, verse_key, juz, updated_at").eq("circle_id", circleId),
    supabase.from("juz_finishes").select("user_id, juz, finished_at").eq("circle_id", circleId).order("finished_at"),
    loadQuranIndex(),
  ]);
  // Who has the app open. Kept separate so the circle still loads if presence isn't set up.
  const seen = await supabase.from("circle_members").select("user_id, last_seen").eq("circle_id", circleId);
  const lastSeen = seen.error ? {} : Object.fromEntries(seen.data.map((m) => [m.user_id, m.last_seen]));

  const error = circle.error || members.error || progress.error || finishes.error;
  if (error) throw error;
  // The circle was deleted, or you're no longer a member: let the screen send you back to the start.
  if (!circle.data) throw new Error(CIRCLE_GONE);

  // The first current member to finish each juz.
  const memberIds = new Set(members.data.map((m) => m.user_id));
  const firstBy = {};
  for (const f of finishes.data) if (memberIds.has(f.user_id) && !firstBy[f.juz]) firstBy[f.juz] = f.user_id;

  const spots = Object.fromEntries(progress.data.map((p) => [p.user_id, p]));
  const colors = assignColors(members.data); // chosen colors, and free ones for anyone who hasn't picked
  const list = members.data.map((m) =>
    describeMember({
      member: m,
      colorOf: colors[m.user_id],
      spot: spots[m.user_id],
      myId: user.id,
      lastSeen: lastSeen[m.user_id],
      circleJuz: circle.data.juz,
      index,
      finished: finishes.data.filter((f) => f.user_id === m.user_id),
      firstBy,
    })
  );
  list.sort((a, b) => b.reach - a.reach);
  const proposal = await loadProposal(circleId, list);
  // The host is whoever made the circle: they can remove members and make a new invite code.
  const isHost = circle.data.created_by === user.id && circle.data.invite_code !== DEMO_CODE;
  // Together: every juz anyone in the circle has finished (30 = one khatm), and finishes in the last 24 hours.
  const current = finishes.data.filter((f) => memberIds.has(f.user_id));
  const byId = Object.fromEntries(list.map((m) => [m.id, m]));
  const recentFinishes = current
    .filter((f) => Date.now() - new Date(f.finished_at).getTime() < 24 * 3600 * 1000)
    .reverse()
    .map((f) => ({ member: byId[f.user_id], juz: f.juz, at: f.finished_at }));
  // Cheers from the last 2 days. Kept separate so the circle still loads before 15_cheers.sql is run.
  const cheerRows = await supabase
    .from("cheers")
    .select("id, from_user, to_user, kind, detail, day, created_at")
    .eq("circle_id", circleId)
    .gt("created_at", new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString())
    .order("created_at", { ascending: false })
    .limit(30);
  const cheers = (cheerRows.error ? [] : cheerRows.data)
    .filter((c) => byId[c.from_user] && byId[c.to_user])
    .map((c) => ({ ...c, from: byId[c.from_user], to: byId[c.to_user], text: cheerText(c.kind, c.detail) }));
  // myFinished: the juz you've finished in this circle (the Read tab marks them).
  const myFinished = [...new Set((finishes.data ?? []).filter((f) => f.user_id === user.id).map((f) => f.juz))];
  return { circle: circle.data, me: user.id, members: list, index, proposal, isHost, juzRead: current.length, recentFinishes, cheers, myFinished };
}

// ---------- Changing the circle's juz together ----------

// The latest juz suggestion (open, or passed in the last 7 days), with who agreed. null if none.
async function loadProposal(circleId, members) {
  const { data, error } = await supabase
    .from("juz_proposals")
    .select("id, juz, proposed_by, created_at, expires_at, passed_at, juz_votes(user_id, created_at)")
    .eq("circle_id", circleId)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error || !data?.length) return null; // also fine if the vote tables aren't set up yet
  const p = data[0];
  const open = !p.passed_at && new Date(p.expires_at) > new Date();
  const recentlyPassed = p.passed_at && Date.now() - new Date(p.passed_at).getTime() < 7 * 24 * 3600 * 1000;
  if (!open && !recentlyPassed) return null;
  const nameOf = (id) => members.find((m) => m.id === id)?.name ?? "Someone";
  const voters = [...p.juz_votes].sort((a, b) => a.created_at.localeCompare(b.created_at)).map((v) => v.user_id);
  return {
    id: p.id,
    juz: p.juz,
    by: nameOf(p.proposed_by),
    agreed: voters.map(nameOf),
    iAgreed: voters.includes(members.find((m) => m.isMe)?.id),
    open,
    passed: !!p.passed_at,
    hoursLeft: Math.max(1, Math.round((new Date(p.expires_at) - Date.now()) / 3600000)),
  };
}

export const VOTES_NEEDED = 2;

export async function proposeJuz(circleId, juz) {
  await ensureUser();
  const { error } = await supabase.rpc("propose_juz", { c: circleId, new_juz: juz });
  if (error) throw new Error(error.message);
}

// Returns true if your agreement made it pass.
export async function agreeJuz(proposalId) {
  await ensureUser();
  const { data, error } = await supabase.rpc("agree_juz", { p: proposalId });
  if (error) throw new Error(error.message);
  return data;
}

// "Move with my companions": start the circle's new juz from its first ayah.
// "1:0" is before every ayah, so you show at the start of the juz with nothing read yet.
export async function moveToJuz(circleId, juz) {
  await saveProgress(circleId, "1:0", juz);
}

// Tell your circle you have the app open. Errors are ignored: presence is a nice extra.
// Host only (checked in the database too): remove a member and block them from rejoining this circle.
export async function removeMember(circleId, userId) {
  await ensureUser();
  const { error } = await supabase.rpc("remove_member", { c: circleId, member: userId });
  if (error) throw new Error(error.message);
}

// Host only: a fresh invite code. The old one stops working.
export async function newInviteCode(circleId) {
  await ensureUser();
  const { data, error } = await supabase.rpc("new_invite_code", { c: circleId });
  if (error) throw new Error(error.message);
  return data;
}

// Reading calendar: log one ayah read today (your local date). Each ayah counts once per day.
export async function logReading(circleId, verse, day) {
  if (!verse?.id) return;
  await ensureUser();
  const { error } = await supabase.rpc("log_reading", { c: circleId, d: day, vid: verse.id, vkey: verse.key });
  if (error) throw error;
}

// Everyone's reading days in a circle between two dates ("YYYY-MM-DD", inclusive).
export async function loadReadingDays(circleId, from, to) {
  await ensureUser();
  const { data, error } = await supabase
    .from("reading_days")
    .select("user_id, day, ayat, first_key, last_key, updated_at")
    .eq("circle_id", circleId)
    .gte("day", from)
    .lte("day", to);
  if (error) throw error;
  return data;
}

// Your color in this circle (one of MEMBER_COLORS' ids). Each color belongs to one person per circle:
// if it's taken you get its other shade, or the first free color. Returns the color you got.
export async function setMyColor(circleId, colorId) {
  if (!isMemberColor(colorId)) return null;
  await ensureUser();
  const { data, error } = await supabase.rpc("set_my_color", { c: circleId, new_color: colorId });
  if (error) throw error;
  return data;
}

export async function touchPresence(circleId) {
  await ensureUser();
  await supabase.rpc("touch_presence", { c: circleId });
}

// Finished a juz: record it, tell the circle in Circle talk, and move on to the next juz.
export async function finishJuz(circleId, juz, lastKey) {
  const user = await ensureUser();
  const { error } = await supabase.from("juz_finishes").insert({ circle_id: circleId, user_id: user.id, juz });
  if (error && error.code !== "23505") throw error; // 23505 = already recorded
  if (!error) {
    await postReflection(
      circleId,
      lastKey,
      juz < 30 ? `Finished Juz ${juz} and moving on to Juz ${juz + 1}.` : "Finished Juz 30, the last juz of the Quran.",
      `Finished Juz ${juz}`
    ).catch(() => {});
  }
  // Juz 30 has no next juz: save its last ayah so Circle home shows it as finished.
  await saveProgress(circleId, lastKey, juz < 30 ? juz + 1 : 30);
}

// Save your spot. Also used as a heartbeat for "reading now".
export async function saveProgress(circleId, verseKey, juz) {
  const user = await ensureUser();
  const { error } = await supabase.from("progress").upsert({
    circle_id: circleId,
    user_id: user.id,
    verse_key: verseKey,
    juz,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

// Turn a member + their progress row into what the screens show.
function describeMember({ member, colorOf, spot, myId, lastSeen, circleJuz, index, finished, firstBy }) {
  const juz = spot?.juz ?? circleJuz;
  const total = index.juz[juz - 1].count;
  const done = doneInJuz(index, juz, spot?.verse_key);
  const recent = spot && Date.now() - new Date(spot.updated_at).getTime() < READING_NOW_MS;
  const lastFinish = finished[finished.length - 1] ?? null;

  let status = "Not started";
  if (done === total) status = "Finished";
  else if (done > 0 && recent) status = "Reading now";
  else if (done > 0) status = "Reading";
  else if (lastFinish) status = "Finished";

  return {
    id: member.user_id,
    name: member.display_name,
    isMe: member.user_id === myId,
    initial: member.display_name.trim().charAt(0).toUpperCase() || "?",
    // Their color: chosen by them, or automatic. color = soft (avatars), dot = strong (dots and lines).
    colorId: colorOf.id,
    chosenColor: member.color ?? null, // null = they never picked (automatic color)
    color: colorOf.soft,
    dot: colorOf.strong,
    juz,
    verseKey: done > 0 ? spot.verse_key : null,
    updatedAt: spot?.updated_at ?? null,
    done,
    total,
    status,
    // How far into the Quran they've read, for sorting (juz start + ayat read).
    reach: index.juz[juz - 1].firstId + done,
    lastFinish: lastFinish && { juz: lastFinish.juz, at: lastFinish.finished_at, first: firstBy[lastFinish.juz] === member.user_id },
    // Here now: has the app open (seen in the last 2 minutes), or is reading right now.
    online:
      member.user_id === myId ||
      status === "Reading now" ||
      (!!lastSeen && Date.now() - new Date(lastSeen).getTime() < HERE_NOW_MS),
  };
}


// "20 min ago", "2 hr ago", "yesterday"
// t: the translator from useT(), for Arabic; left out, the English stays exactly as it was.
const english = (text, vars) => translate("en", text, vars);

export function timeAgo(iso, t = english) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return t("just now");
  if (min < 60) return t("{n} min ago", { n: min });
  const hr = Math.round(min / 60);
  if (hr < 24) return t("{n} hr ago", { n: hr });
  return hr < 48 ? t("yesterday") : t("{n} days ago", { n: Math.round(hr / 24) });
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
    supabase.from("circle_members").select("user_id, display_name, color").eq("circle_id", circleId).order("joined_at"),
  ]);
  if (refl.error || members.error) throw refl.error || members.error;

  const ids = refl.data.map((r) => r.id);
  const benefits = ids.length
    ? await supabase.from("reflection_benefits").select("reflection_id, user_id").in("reflection_id", ids)
    : { data: [] };
  if (benefits.error) throw benefits.error;

  const names = Object.fromEntries(members.data.map((m) => [m.user_id, m.display_name]));
  const colors = assignColors(members.data); // the same colors Circle home shows
  return refl.data.map((r) => {
    const mine = benefits.data.filter((b) => b.reflection_id === r.id);
    const name = names[r.user_id] ?? "Former member";
    return {
      ...r,
      name,
      isMe: r.user_id === user.id,
      initial: name.charAt(0).toUpperCase(),
      color: colors[r.user_id]?.soft ?? "var(--chip)", // "Former member" has no color
      dot: colors[r.user_id]?.strong,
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

// ---------- Circle points ----------

// Points for everyone in the circle (see supabase/14_circle_points.sql for how they're counted).
// since: { day: "2026-12-06", at: ISO time } for "this week", or null for all time.
export async function loadPoints(circleId, since) {
  await ensureUser();
  const { data, error } = await supabase.rpc("circle_points", {
    c: circleId,
    since_day: since?.day ?? null,
    since_at: since?.at ?? null,
  });
  if (error) throw error;
  return data;
}

// ---------- Cheers ----------

// The words of each preset cheer (see supabase/15_cheers.sql). No free text.
export function cheerText(kind, detail, t = english) {
  if (kind === "finish") return t("Masha'Allah on finishing Juz {n}", { n: detail });
  if (kind === "keep") return t("Keep going from {key}", { key: detail });
  if (kind === "start") return t("Start with us, bismillah");
  return t("I'm reading now, join me?");
}

// Which cheers make sense for this friend right now.
export function cheersFor(member) {
  const list = [];
  const recent = member.lastFinish && Date.now() - new Date(member.lastFinish.at).getTime() < 3 * 24 * 3600 * 1000;
  if (recent) list.push({ kind: "finish", detail: member.lastFinish.juz });
  if (member.verseKey) list.push({ kind: "keep", detail: member.verseKey });
  else list.push({ kind: "start" });
  list.push({ kind: "join" });
  return list;
}

export async function sendCheer(circleId, toUserId, kind, day) {
  await ensureUser();
  const { error } = await supabase.rpc("send_cheer", { c: circleId, to_member: toUserId, k: kind, d: day });
  if (error) throw error;
}

// ---------- Your own stats ----------

// Your reading days (all your circles) between two dates ("YYYY-MM-DD", inclusive), for the private Stats page.
export async function loadMyReading(from, to) {
  const user = await ensureUser();
  const { data, error } = await supabase
    .from("reading_days")
    .select("circle_id, day, ayat, first_id, last_id, first_key, last_key")
    .eq("user_id", user.id)
    .gte("day", from)
    .lte("day", to);
  if (error) throw error;
  return data;
}
