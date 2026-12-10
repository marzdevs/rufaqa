// Focused reading: one ayah at a time for today's portion.
// This part runs on the server: it loads the verses from the Quran Foundation API
// (cached for days, since the text never changes) and hands them to the interactive Reader.

import { getChapter, getPortionVerses } from "@/lib/quran";
import { PORTION } from "@/lib/portion";
import Reader from "./Reader";

export const metadata = { title: "Read · Rufaqa" };

export default async function ReadPage() {
  const { chapter, from, to } = PORTION;
  const [surah, verses] = await Promise.all([getChapter(chapter), getPortionVerses(chapter, from, to)]);

  return <Reader surah={surah} verses={verses} />;
}
