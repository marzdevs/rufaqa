// Tajweed colors for the reader. Which letters get which rule comes from the Quran Foundation API
// (text_uthmani_tajweed); this file only says how each rule looks and what it's called.
// Colors follow the families used in printed tajweed mushafs: madd in reds, nasal (ghunnah) rules
// in greens, qalqalah in blue, letters that are not pronounced in grey.
export const TAJWEED = {
  madda_necessary: { name: "Madd lazim", note: "Lengthen 6 counts.", color: "#A3132E" },
  madda_obligatory: { name: "Madd wajib", note: "Lengthen 4 or 5 counts.", color: "#D2263D" },
  madda_permissible: { name: "Madd jaiz", note: "Lengthen 2, 4 or 6 counts.", color: "#E0663A" },
  madda_normal: { name: "Madd tabi'i", note: "Natural lengthening, 2 counts.", color: "#C48A2C" },
  ghunnah: { name: "Ghunnah", note: "Nasal sound on a doubled noon or meem, 2 counts.", color: "#1E9455" },
  idgham_ghunnah: { name: "Idgham with ghunnah", note: "Noon sakinah or tanween merges into ي ن م و, with a nasal sound.", color: "#178A4C" },
  ikhafa: { name: "Ikhfa", note: "Noon sakinah or tanween is hidden, with a nasal sound.", color: "#43A86B" },
  ikhafa_shafawi: { name: "Ikhfa shafawi", note: "Meem sakinah is hidden before ب, with a nasal sound.", color: "#43A86B" },
  idgham_shafawi: { name: "Idgham shafawi", note: "Meem sakinah merges into the next meem.", color: "#178A4C" },
  iqlab: { name: "Iqlab", note: "Noon sakinah or tanween becomes a meem sound before ب.", color: "#1F8A8A" },
  qalaqah: { name: "Qalqalah", note: "A light bounce on ق ط ب ج د when they have sukoon.", color: "#2E6FD8" },
  idgham_wo_ghunnah: { name: "Idgham without ghunnah", note: "Noon sakinah or tanween merges into ل or ر, no nasal sound.", color: "#8E959E" },
  idgham_mutajanisayn: { name: "Idgham mutajanisayn", note: "Two letters from the same place in the mouth merge.", color: "#8E959E" },
  idgham_mutaqaribayn: { name: "Idgham mutaqaribayn", note: "Two letters from nearby places in the mouth merge.", color: "#8E959E" },
  ham_wasl: { name: "Hamzat al-wasl", note: "Not pronounced when you read on from the word before.", color: "#9AA0A8" },
  laam_shamsiyah: { name: "Lam shamsiyyah", note: "The lam is silent; the next letter is doubled.", color: "#9AA0A8" },
  slnt: { name: "Silent letter", note: "Written but not pronounced.", color: "#9AA0A8" },
};

// The rules that appear in one ayah, in a steady order (the order of the list above).
export function rulesIn(pieces = []) {
  const used = new Set(pieces.map(([, rule]) => rule));
  return Object.keys(TAJWEED).filter((r) => used.has(r));
}
