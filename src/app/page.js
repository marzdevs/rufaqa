// Home page for tonight: proves the whole chain works (server -> Quran Foundation API -> page).
// Tomorrow this becomes the focused reader; Friday it becomes Circle home.

import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getVerse } from "@/lib/quran";

// Prelive only has surahs 1-2, so show Al-Fatihah there and Al-Mulk in production.
const SAMPLE =
  process.env.QF_ENV === "production"
    ? { key: "67:1", surah: "Al-Mulk" }
    : { key: "1:1", surah: "Al-Fatihah" };

// Loads one verse on the server. Wrapped in <Suspense> below so the page shell
// shows right away while the verse streams in (this Next.js version requires that for live data).
async function VerseCard({ verseKey, surah }) {
  // Render this card per request, so a failed API call is never baked into the static page.
  // The verse itself is still cached by "use cache" in getVerse.
  await connection();
  let verse = null;
  let error = null;
  try {
    verse = await getVerse(verseKey);
  } catch (err) {
    error = err.message;
  }

  if (!verse) {
    return (
      <p className="text-sm text-coral">
        Couldn&apos;t load the verse yet: {error}. Check QF_CLIENT_ID and QF_CLIENT_SECRET in .env.local.
      </p>
    );
  }

  return (
    <>
      <p dir="rtl" lang="ar" className="font-arabic text-3xl leading-loose text-right">
        {verse.text_uthmani}
      </p>
      <p className="text-[15px] leading-relaxed">
        {verse.translations?.[0]?.text?.replace(/<[^>]+>/g, "")}
      </p>
      <span className="text-xs text-muted">
        {surah} {verseKey} · {verse.translations?.[0]?.resource_name ?? "Translation"} · via Quran Foundation API
      </span>
    </>
  );
}

export default function Home() {
  return (
    <main className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <span className="text-sm text-muted">Read, understand and reflect together</span>
        <h1 className="font-serif text-4xl">Rufaqa</h1>
      </header>

      <section className="rounded-3xl border border-line bg-white p-5 flex flex-col gap-3">
        <Suspense fallback={<p className="text-sm text-muted">Loading verse…</p>}>
          <VerseCard verseKey={SAMPLE.key} surah={SAMPLE.surah} />
        </Suspense>
      </section>

      <Link
        href="/read"
        className="flex min-h-14 items-center justify-center rounded-full bg-teal text-base font-bold text-white"
      >
        Start reading · Al-Mulk 1–15
      </Link>
    </main>
  );
}
