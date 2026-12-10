// Member colors: the palette companions choose from. 8 color families, each with a light and a deep shade,
// so if someone in your circle has light rose you can still be deep rose (berry).
// Each color has a soft tone (avatar backgrounds) and a strong tone (small dots and lines, like the calendar
// and a reflection's margin). The ids match supabase/13_unique_colors.sql.
// In one circle, each color belongs to one person.
export const MEMBER_COLORS = [
  // Light shades
  { id: "peach", name: "Peach", soft: "#F6D7CC", strong: "#E07F62", pair: "terracotta" },
  { id: "rose", name: "Rose", soft: "#F5D3DE", strong: "#CF6189", pair: "berry" },
  { id: "sand", name: "Sand", soft: "#F3E3BF", strong: "#C99630", pair: "amber" },
  { id: "sage", name: "Sage", soft: "#DCE8D3", strong: "#6FA756", pair: "forest" },
  { id: "aqua", name: "Aqua", soft: "#D6E8E6", strong: "#3FA79B", pair: "teal" },
  { id: "sky", name: "Sky", soft: "#D5E3F6", strong: "#4D83CF", pair: "navy" },
  { id: "lilac", name: "Lilac", soft: "#E3DAF2", strong: "#8F78D2", pair: "plum" },
  { id: "stone", name: "Stone", soft: "#D9D6C6", strong: "#8D8670", pair: "slate" },
  // Deep shades: clearly darker, so they stay different from the light ones even as tiny dots
  { id: "terracotta", name: "Terracotta", soft: "#EBB39E", strong: "#B4502C", pair: "peach" },
  { id: "berry", name: "Berry", soft: "#E8A9C0", strong: "#A03A65", pair: "rose" },
  { id: "amber", name: "Amber", soft: "#EACB86", strong: "#966A0F", pair: "sand" },
  { id: "forest", name: "Forest", soft: "#B8D3A6", strong: "#3D772A", pair: "sage" },
  { id: "teal", name: "Teal", soft: "#A9D6D0", strong: "#1E776D", pair: "aqua" },
  { id: "navy", name: "Navy", soft: "#AFC8EE", strong: "#2B57A3", pair: "sky" },
  { id: "plum", name: "Plum", soft: "#C9B8EA", strong: "#6042AB", pair: "lilac" },
  { id: "slate", name: "Slate", soft: "#C3C9D3", strong: "#535F77", pair: "stone" },
];
const BY_ID = Object.fromEntries(MEMBER_COLORS.map((c) => [c.id, c]));

export const isMemberColor = (id) => Boolean(BY_ID[id]);
export const colorById = (id) => BY_ID[id];

const hash = (s = "") => {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
};

// Colors for everyone in a circle: chosen colors first, then people who never picked one get a free color
// (starting from one that stays the same for them), so nobody shares a color unless all 16 are used.
// members: [{ user_id, color }] in join order. Returns { user_id: palette entry }.
export function assignColors(members) {
  const out = {};
  const used = new Set();
  for (const m of members) {
    if (BY_ID[m.color] && !used.has(m.color)) {
      out[m.user_id] = BY_ID[m.color];
      used.add(m.color);
    }
  }
  for (const m of members) {
    if (out[m.user_id]) continue;
    const start = hash(m.user_id) % MEMBER_COLORS.length;
    let pick = MEMBER_COLORS[start];
    for (let i = 0; i < MEMBER_COLORS.length; i++) {
      const c = MEMBER_COLORS[(start + i) % MEMBER_COLORS.length];
      if (!used.has(c.id)) {
        pick = c;
        break;
      }
    }
    out[m.user_id] = pick;
    used.add(pick.id);
  }
  return out;
}

// A single person's color when the rest of the circle isn't known (falls back to a steady automatic one).
export function memberColor(userId, chosen) {
  return BY_ID[chosen] ?? MEMBER_COLORS[hash(userId) % MEMBER_COLORS.length];
}
