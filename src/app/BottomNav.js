// Bottom navigation, floating at the bottom of the phone-width column.
// Pages that show it add bottom padding (pb-24) so nothing hides behind it.
// On a computer (lg) it becomes a side menu on the left of the page (see globals.css for the page offset).

import Link from "next/link";
import { CircleMenuArt, JournalMenuArt, MyDayMenuArt, ReadMenuArt } from "./CardArt";

const ITEMS = [
  { href: "/", label: "Circle", icon: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="10" r="2.5" /><path d="M3 20a6 6 0 0 1 12 0M14 20a4 4 0 0 1 7 0" /></> },
  { href: "/read", label: "Read", icon: <path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z" /> },
  { href: "/journal", label: "Journal", icon: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></> },
  { href: "/my-day", label: "My day", icon: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></> },
];

// The menu takes on the page you're on. On phones: a floating rounded bar, where the current page's icon sits
// in a pill of the page's deep color and its label takes that color; the rest stay quiet and gray.
// On computers: the side menu in the page's soft tint, the current page a full pill, and the page's scene.
// [menu tint (computer), pill color, label color (phone), pill on computer, scene]
const LOOK = {
  "/": ["lg:bg-circletint", "bg-vote", "text-vote", "lg:bg-vote", CircleMenuArt],
  "/read": ["lg:bg-readtint", "bg-khatm", "text-khatm", "lg:bg-khatm", ReadMenuArt],
  "/journal": ["lg:bg-journaltint", "bg-talk", "text-talk", "lg:bg-talk", JournalMenuArt],
  "/my-day": ["lg:bg-mydaytint", "bg-here", "text-here", "lg:bg-here", MyDayMenuArt],
};

export default function BottomNav({ active }) {
  const [tint, pill, ink, deskPill, Art] = LOOK[active] ?? ["lg:bg-card", "bg-teal", "text-teal", "lg:bg-teal", null];
  return (
    <nav
      aria-label="Main"
      className={`fixed inset-x-3 bottom-[max(10px,env(safe-area-inset-bottom))] z-20 mx-auto max-w-[406px] rounded-[28px] border border-line/70 bg-card/95 px-1.5 py-1.5 shadow-[0_12px_32px_-10px_rgb(29_43_58/0.28)] backdrop-blur lg:inset-x-auto lg:bottom-auto lg:left-[calc(max(0px,50%-590px)+32px)] lg:top-8 lg:mx-0 lg:w-[184px] lg:max-w-none lg:overflow-hidden lg:rounded-[20px] lg:border-0 lg:p-3 lg:pb-0 lg:shadow-none lg:backdrop-blur-none ${tint}`}
    >
      <Link href="/" className="hidden px-3 pb-3 pt-1 font-serif text-[22px] text-ink lg:block">
        Rufaqa
      </Link>
      <ul className="grid grid-cols-4 lg:grid-cols-1 lg:gap-1">
        {ITEMS.map((item) => {
          const on = item.href === active;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-[22px] text-[11px] lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-sm ${
                  on ? `font-bold ${ink} lg:text-white ${deskPill}` : "font-semibold text-muted lg:text-body lg:hover:bg-white/60"
                }`}
              >
                {/* Phones: the icon sits in a soft pill when its page is open. */}
                <span
                  className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200 lg:h-auto lg:w-auto lg:bg-transparent ${
                    on ? `${pill} text-white` : ""
                  }`}
                >
                  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={on ? 2.2 : 1.9} strokeLinecap="round" strokeLinejoin="round">
                    {item.icon}
                  </svg>
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
      {Art && (
        <div className="-mx-3 mt-3 hidden lg:block">
          <Art />
        </div>
      )}
    </nav>
  );
}
