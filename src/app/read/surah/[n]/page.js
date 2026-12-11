// Read one whole surah, ayah by ayah. Verses come from the Quran Foundation API (cached for days).

import { notFound } from "next/navigation";
import { getQuranIndex, getSurahVerses } from "@/lib/quran";
import Reader from "../../Reader";

export function generateStaticParams() {
  return [{ n: "67" }, { n: "1" }, { n: "36" }];
}

export async function generateMetadata({ params }) {
  const { n } = await params;
  const index = await getQuranIndex();
  return { title: `${index.surahs[Number(n) - 1]?.name ?? "Surah"} · Rufaqa` };
}

export default async function SurahPage({ params }) {
  const id = Number((await params).n);
  if (!Number.isInteger(id) || id < 1 || id > 114) notFound();
  const [index, verses] = await Promise.all([getQuranIndex(), getSurahVerses(id)]);
  const surah = index.surahs[id - 1];

  return (
    <Reader
      title={surah.name}
      subtitle={surah.meaning}
      // Arabic mode: the surah's Arabic name from the Quran Foundation API, e.g. "سورة الملك".
      arTitle={`سورة ${surah.arabic}`}
      arSubtitle={`${surah.count} آية`}
      place={`surah:${id}`}
      verses={verses}
      surahNames={Object.fromEntries(index.surahs.map((s) => [s.id, s.name]))}
      surahArabic={Object.fromEntries(index.surahs.map((s) => [s.id, s.arabic]))}
    />
  );
}
