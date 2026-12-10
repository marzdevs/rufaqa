// Browser-side Supabase client. The anon key is meant to be public:
// Row Level Security (supabase/schema.sql) decides what each person can read and write.

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;

// Everyone gets a quiet anonymous account the first time (no email, no password).
// Supabase keeps the session in localStorage, so you stay "you" on this device.
export async function ensureUser() {
  if (!supabase) throw new Error("Supabase isn't configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session.user;
  const { data: signedIn, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return signedIn.user;
}
