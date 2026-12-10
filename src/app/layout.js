import { Inter, DM_Serif_Display, Amiri } from "next/font/google";
import "./globals.css";
import Presence from "./Presence";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const serif = DM_Serif_Display({ variable: "--font-dmserif", subsets: ["latin"], weight: "400" });
const amiri = Amiri({ variable: "--font-amiri", subsets: ["arabic"], weight: ["400", "700"] });

export const metadata = {
  title: "Rufaqa · Read the Quran together",
  description: "A small private circle reads the same daily portion, sees where everyone stopped, and reflects together.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${serif.variable} ${amiri.variable} h-full antialiased`}>
      <body className="min-h-full bg-sand text-ink font-sans">
        <Presence />
        {/* Mobile-first: on a laptop the app sits in a centered phone-width column */}
        <div className="mx-auto min-h-full w-full max-w-[430px] px-5 py-6">{children}</div>
      </body>
    </html>
  );
}
