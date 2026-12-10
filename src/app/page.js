// Home: the welcome screen if you're not in a circle yet, otherwise your Circle home.
// Both need your browser session (Supabase anonymous sign-in), so they're client components.

import HomeApp from "./HomeApp";

export default function Home() {
  return <HomeApp />;
}
