import { Noto_Sans, Reem_Kufi, Amiri_Quran } from "next/font/google";
import "./globals.css";
import Presence from "./Presence";

// The color theme: "dawn" (sky, sand, lagoon blue, apricot, rose), "night" (night blue, rose, sea glass)
// or "mushaf" (green, gold, lapis). All live in src/app/globals.css. Change this one word to switch.
const THEME = "dawn";

const noto = Noto_Sans({ variable: "--font-noto", subsets: ["latin"] });
// Reem Kufi: a geometric Kufic-style face for headings. Amiri Quran: made for Quran text.
const kufi = Reem_Kufi({ variable: "--font-kufi", subsets: ["latin"], weight: ["500", "600", "700"] });
const amiriQuran = Amiri_Quran({ variable: "--font-amiri-quran", subsets: ["arabic"], weight: "400" });

export const metadata = {
  title: "Rufaqa · Read the Quran together",
  description: "A small private circle reads the same daily portion, sees where everyone stopped, and reflects together.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme={THEME} className={`${noto.variable} ${kufi.variable} ${amiriQuran.variable} h-full antialiased`}>
      <body className="min-h-full bg-sand text-ink font-sans">
        <Presence />
        {/* Mobile-first: on a laptop the app sits in a centered phone-width column */}
        <div className="mx-auto min-h-full w-full max-w-[430px] px-5 py-6">{children}</div>
      </body>
    </html>
  );
}
