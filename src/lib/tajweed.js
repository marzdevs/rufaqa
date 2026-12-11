// Tajweed colors for the reader. Which letters get which rule comes from the Quran Foundation API
// (text_uthmani_tajweed); this file only says how each rule looks and what it's called.
// Names only, on purpose: no explanations written for this app (Quran Foundation gives the rule tags, not notes).
// Colors follow the families used in printed tajweed mushafs: madd in reds, nasal (ghunnah) rules
// in greens, qalqalah in blue, letters that are not pronounced in grey.
export const TAJWEED = {
  madda_necessary: { name: "Madd lazim", color: "#A3132E" },
  madda_obligatory: { name: "Madd wajib", color: "#D2263D" },
  madda_permissible: { name: "Madd jaiz", color: "#E0663A" },
  madda_normal: { name: "Madd tabi'i", color: "#C48A2C" },
  ghunnah: { name: "Ghunnah", color: "#1E9455" },
  idgham_ghunnah: { name: "Idgham with ghunnah", color: "#178A4C" },
  ikhafa: { name: "Ikhfa", color: "#43A86B" },
  ikhafa_shafawi: { name: "Ikhfa shafawi", color: "#43A86B" },
  idgham_shafawi: { name: "Idgham shafawi", color: "#178A4C" },
  iqlab: { name: "Iqlab", color: "#1F8A8A" },
  qalaqah: { name: "Qalqalah", color: "#2E6FD8" },
  idgham_wo_ghunnah: { name: "Idgham without ghunnah", color: "#8E959E" },
  idgham_mutajanisayn: { name: "Idgham mutajanisayn", color: "#8E959E" },
  idgham_mutaqaribayn: { name: "Idgham mutaqaribayn", color: "#8E959E" },
  ham_wasl: { name: "Hamzat al-wasl", color: "#9AA0A8" },
  laam_shamsiyah: { name: "Lam shamsiyyah", color: "#9AA0A8" },
  slnt: { name: "Silent letter", color: "#9AA0A8" },
};

// The rules that appear in one ayah, in a steady order (the order of the list above).
export function rulesIn(pieces = []) {
  const used = new Set(pieces.map(([, rule]) => rule));
  return Object.keys(TAJWEED).filter((r) => used.has(r));
}
