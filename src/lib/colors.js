// Member colors: the palette companions choose from. Each color has a soft shade (avatar backgrounds)
// and a strong shade (small dots and lines, like the calendar and a reflection's margin).
// The ids match the check in supabase/12_member_colors.sql.
export const MEMBER_COLORS = [
  { id: "peach", name: "Peach", soft: "#F6D7CC", strong: "#E07F62" },
  { id: "rose", name: "Rose", soft: "#F5D3DE", strong: "#CF6189" },
  { id: "sand", name: "Sand", soft: "#F3E3BF", strong: "#C99630" },
  { id: "sage", name: "Sage", soft: "#DCE8D3", strong: "#6FA756" },
  { id: "aqua", name: "Aqua", soft: "#D6E8E6", strong: "#3FA79B" },
  { id: "sky", name: "Sky", soft: "#D5E3F6", strong: "#4D83CF" },
  { id: "lilac", name: "Lilac", soft: "#E3DAF2", strong: "#8F78D2" },
  { id: "stone", name: "Stone", soft: "#D9D6C6", strong: "#8D8670" },
];
const BY_ID = Object.fromEntries(MEMBER_COLORS.map((c) => [c.id, c]));

// The member's chosen color, or (if they haven't picked one) an automatic one that stays the same for them.
export function memberColor(userId, chosen) {
  if (BY_ID[chosen]) return BY_ID[chosen];
  let h = 0;
  for (const ch of userId ?? "") h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return MEMBER_COLORS[h % MEMBER_COLORS.length];
}

export const isMemberColor = (id) => Boolean(BY_ID[id]);
