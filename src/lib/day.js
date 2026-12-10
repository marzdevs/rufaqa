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
export const emptyDay = () => ({ prayers: {}, tahajjud: false, water: 0, meals: {}, morning: null });
