// Seeds the demo circle that "Try the demo circle" joins.
// Run once:  node --env-file=.env.local scripts/seed-demo.mjs
// It signs in 4 anonymous demo members with the public anon key (RLS still applies),
// creates "Sisters' circle", and sets everyone's spot. Then it prints one SQL line
// that renames the circle's invite code to DEMO (run it in Supabase > SQL Editor).

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) throw new Error("Add the NEXT_PUBLIC_SUPABASE_* values to .env.local first.");

const minutesAgo = (m) => new Date(Date.now() - m * 60_000).toISOString();

// name, last ayah finished (null = not started), how long ago
const MEMBERS = [
  ["Aisha", "67:15", minutesAgo(95)],
  ["Sara", "67:15", minutesAgo(60)],
  ["Huda", "67:7", minutesAgo(2)],
  ["Noor", null, null],
];

let code;
let circleId;

for (const [name, verseKey, at] of MEMBERS) {
  // A fresh client per member = a separate anonymous account.
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { error: authError } = await db.auth.signInAnonymously();
  if (authError) throw authError;

  if (!circleId) {
    const { data, error } = await db.rpc("create_circle", { circle_name: "Sisters' circle", member_name: name });
    if (error) throw error;
    ({ circle_id: circleId, invite_code: code } = data[0]);
  } else {
    const { error } = await db.rpc("join_circle", { code, member_name: name });
    if (error) throw error;
  }

  if (verseKey) {
    const { data: u } = await db.auth.getUser();
    const { error } = await db.from("progress").upsert({ circle_id: circleId, user_id: u.user.id, verse_key: verseKey, updated_at: at });
    if (error) throw error;
  }
  console.log(`Added ${name}${verseKey ? ` at ${verseKey}` : ""}`);
}

console.log(`\nDemo circle created with code ${code}. Now run this in Supabase > SQL Editor:\n`);
console.log(`update circles set invite_code = 'DEMO' where invite_code = '${code}';\n`);
