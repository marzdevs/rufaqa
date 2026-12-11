"use client";

// The map of the Quran (114 surahs, 30 juz) in the browser, loaded once from /api/quran-index.
// Used to work out how far into a juz someone is.

// ?v=2: bump it when the index changes shape, so browsers skip their cached copy.
let promise = null;
export function loadQuranIndex() {
  promise ??= fetch("/api/quran-index?v=2").then((r) => {
    if (!r.ok) throw new Error("Couldn't load the Quran index");
    return r.json();
  });
  promise.catch(() => (promise = null)); // try again next time
  return promise;
}

// Running number of a verse in the whole Quran (1 to 6236).
export function verseId(index, key) {
  const [s, a] = key.split(":").map(Number);
  return index.surahs[s - 1].offset + a;
}

// How many ayat of this juz are read, if the last one read is `key` (0 if `key` is outside the juz).
export function doneInJuz(index, juz, key) {
  if (!key) return 0;
  const j = index.juz[juz - 1];
  const id = verseId(index, key);
  return id >= j.firstId && id <= j.lastId ? id - j.firstId + 1 : 0;
}

// The ayah after `key`, or null at the end of the Quran.
export function nextVerseKey(index, key) {
  const id = verseId(index, key) + 1;
  if (id > 6236) return null;
  const s = index.surahs.findLast((x) => x.offset < id);
  return `${s.id}:${id - s.offset}`;
}

// Surah names in a juz, e.g. "Al-Mulk to Al-Mursalat".
// ar = true: the surahs' Arabic names (from the Quran Foundation API), e.g. "الملك إلى المرسلات".
export function juzLabel(index, juz, ar = false) {
  const j = index.juz[juz - 1];
  const nameOf = (id) => (ar ? index.surahs[id - 1].arabic || index.surahs[id - 1].name : index.surahs[id - 1].name);
  const first = nameOf(j.surahs[0]);
  const last = nameOf(j.surahs[j.surahs.length - 1]);
  return first === last ? first : ar ? `${first} إلى ${last}` : `${first} to ${last}`;
}
