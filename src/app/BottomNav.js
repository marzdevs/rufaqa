// Bottom navigation, fixed to the bottom of the phone-width column.
// Pages that show it add bottom padding (pb-24) so nothing hides behind it.
// On a computer (lg) it becomes a side menu on the left of the page (see globals.css for the page offset).

import Link from "next/link";

const ITEMS = [
  { href: "/", label: "Circle", icon: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="10" r="2.5" /><path d="M3 20a6 6 0 0 1 12 0M14 20a4 4 0 0 1 7 0" /></> },
  { href: "/read", label: "Read", icon: <path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z" /> },
  { href: "/journal", label: "Journal", icon: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></> },
  { href: "/my-day", label: "My day", icon: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></> },
];

export default function BottomNav({ active }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-[430px] border-t border-line bg-sand/95 px-5 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur lg:inset-x-auto lg:bottom-auto lg:left-[calc(max(0px,50%-590px)+32px)] lg:top-8 lg:mx-0 lg:w-[184px] lg:max-w-none lg:rounded-[20px] lg:border lg:border-line lg:bg-card lg:p-3"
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
                className={`flex min-h-12 flex-col items-center justify-center gap-[3px] text-[11px] lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-sm ${
                  on ? "font-bold text-teal lg:bg-tealsoft" : "font-semibold text-subtle lg:hover:bg-chip"
                }`}
              >
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {item.icon}
                </svg>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
