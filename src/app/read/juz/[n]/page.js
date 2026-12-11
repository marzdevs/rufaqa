// Read one juz, ayah by ayah. Verses come from the Quran Foundation API (cached for days).

import { notFound } from "next/navigation";
import { getJuzVerses, getQuranIndex } from "@/lib/quran";
import Reader from "../../Reader";

// A few juz are built ahead of time; the rest are built on first visit and then kept.
export function generateStaticParams() {
  return [{ n: "29" }, { n: "30" }, { n: "1" }];
}

export async function generateMetadata({ params }) {
  const { n } = await params;
  return { title: `Juz ${n} · Rufaqa` };
}

export default async function JuzPage({ params }) {
  const juz = Number((await params).n);
  if (!Number.isInteger(juz) || juz < 1 || juz > 30) notFound();
  const [index, verses] = await Promise.all([getQuranIndex(), getJuzVerses(juz)]);
  const j = index.juz[juz - 1];
  const names = index.surahs.map((s) => s.name);
  const first = names[j.surahs[0] - 1];
  const last = names[j.surahs[j.surahs.length - 1] - 1];
  const firstAr = index.surahs[j.surahs[0] - 1].arabic;
  const lastAr = index.surahs[j.surahs[j.surahs.length - 1] - 1].arabic;

  return (
    <Reader
      title={`Juz ${juz}`}
      subtitle={first === last ? first : `${first} to ${last}`}
      // Arabic mode: "الجزء 29" and the surahs' Arabic names from the Quran Foundation API.
      arTitle={`الجزء ${juz}`}
      arSubtitle={firstAr === lastAr ? firstAr : `${firstAr} إلى ${lastAr}`}
      place={`juz:${juz}`}
      juz={juz}
      quarters={j.quarters}
      verses={verses}
      surahNames={Object.fromEntries(index.surahs.map((s) => [s.id, s.name]))}
      surahArabic={Object.fromEntries(index.surahs.map((s) => [s.id, s.arabic]))}
    />
  );
}
