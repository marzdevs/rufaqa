// The server loads the list of surahs from the Quran Foundation API (cached for days),
// so a journal entry can be linked to any ayah of the Quran.

import { getQuranIndex } from "@/lib/quran";
import Journal from "./Journal";

export const metadata = { title: "Journal · Rufaqa" };

export default async function JournalPage() {
  const { surahs } = await getQuranIndex();
  return <Journal surahs={surahs} />;
}
