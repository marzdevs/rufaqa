// The server loads today's portion from the Quran Foundation API (cached for days),
// so the journal can show the Arabic and translation of the ayah an entry is linked to.

import { getPortionVerses } from "@/lib/quran";
import { PORTION } from "@/lib/portion";
import Journal from "./Journal";

export const metadata = { title: "Journal · Rufaqa" };

export default async function JournalPage() {
  const verses = await getPortionVerses(PORTION.chapter, PORTION.from, PORTION.to);
  return <Journal verses={verses} />;
}
