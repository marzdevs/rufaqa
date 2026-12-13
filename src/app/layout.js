import { Noto_Sans, Noto_Sans_Arabic, Reem_Kufi, Amiri_Quran } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import LangRoot from "./LangRoot";
import Presence from "./Presence";
import SkyBackdrop from "./SkyBackdrop";

// The color theme: "dawn" (sky, sand, lagoon blue, apricot, rose), "night" (night blue, rose, sea glass)
// or "mushaf" (green, gold, lapis). All live in src/app/globals.css. Change this one word to switch.
const THEME = "dawn";

const noto = Noto_Sans({ variable: "--font-noto", subsets: ["latin"] });
// Reem Kufi: a geometric Kufic-style face for headings. Amiri Quran: made for Quran text.
const kufi = Reem_Kufi({ variable: "--font-kufi", subsets: ["latin", "arabic"], weight: ["500", "600", "700"] });
// Noto Sans Arabic: the app's own words when someone picks Arabic (globals.css switches to it).
const notoArabic = Noto_Sans_Arabic({ variable: "--font-noto-arabic", subsets: ["arabic"] });
const amiriQuran = Amiri_Quran({ variable: "--font-amiri-quran", subsets: ["arabic"], weight: "400" });

// The phone's top bar matches the page background; the page can run under the iPhone notch and home bar
// (the bottom nav already keeps clear of the home bar with env(safe-area-inset-bottom)).
export const viewport = {
  themeColor: "#F5F8FC", // the dawn background; change it too if you switch THEME
  viewportFit: "cover",
};

export const metadata = {
  title: "Rufaqa · Read the Quran together",
  description: "A small private circle reads the same daily portion, sees where everyone stopped, and reflects together.",
  // Opened from the iPhone home screen: full screen, with the app's own name under the icon.
  appleWebApp: { capable: true, title: "Rufaqa", statusBarStyle: "default" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme={THEME} className={`${noto.variable} ${notoArabic.variable} ${kufi.variable} ${amiriQuran.variable} h-full antialiased`}>
      <body className="min-h-full bg-sand text-ink font-sans">
        {/* The sky and dunes behind every page; the sky follows the time of day. */}
        <SkyBackdrop />
        {/* English or Arabic: sets the page language and direction (right to left for Arabic). */}
        <LangRoot />
        <Presence />
        {/* Mobile-first: on a laptop the app sits in a centered phone-width column */}
        <div className="app-frame mx-auto min-h-full w-full max-w-[430px] px-5 pb-6 pt-[max(1.5rem,env(safe-area-inset-top))] lg:max-w-[1180px] lg:px-8 lg:pt-8">{children}</div>
        {/* Vercel Web Analytics: counts page views and where visitors come from. No cookies, nothing personal. */}
        <Analytics />
      </body>
    </html>
  );
}
