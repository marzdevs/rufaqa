// Shape of one private day, stored in localStorage as "rufaqa:day:YYYY-MM-DD".
export const DAY_PREFIX = "rufaqa:day:";
export const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
export const MEALS = [
  { id: "gentle", title: "Broke my fast gently", sub: "Dates and water first" },
  { id: "iftar", title: "Balanced iftar", sub: "Protein, vegetables and something filling" },
  { id: "suhoor", title: "Suhoor before Fajr", sub: "Even something small helps" },
  { id: "sleep", title: "Asleep by 11 PM", sub: "Easier tahajjud and a fresher fast" },
];
export const GLASSES = 8;
// Three short phrases after prayer, 33 each. Only these phrases are written in the app (no Quran text, no explanations).
export const DHIKR = [
  { id: "subhanallah", name: "SubhanAllah", arabic: "سُبْحَانَ ٱللَّٰهِ" },
  { id: "alhamdulillah", name: "Alhamdulillah", arabic: "ٱلْحَمْدُ لِلَّٰهِ" },
  { id: "allahuakbar", name: "Allahu akbar", arabic: "ٱللَّٰهُ أَكْبَرُ" },
];
export const DHIKR_GOAL = 33;
// Days saved before Dec 11 have no fasting or dhikr yet; read them with `day.fasting` and `day.dhikr?.[id] ?? 0`.
export const emptyDay = () => ({ prayers: {}, tahajjud: false, fasting: false, dhikr: {}, water: 0, meals: {}, morning: null });
