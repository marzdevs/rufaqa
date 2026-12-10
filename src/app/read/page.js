// The Quran: all 30 juz and all 114 surahs, from the Quran Foundation API.
// Your circle's juz is at the top; tap any juz or surah to read it ayah by ayah.

import { getQuranIndex } from "@/lib/quran";
import QuranHome from "./QuranHome";

export const metadata = { title: "Read · Rufaqa" };

export default async function ReadPage() {
  const index = await getQuranIndex();
  return <QuranHome index={index} />;
}
