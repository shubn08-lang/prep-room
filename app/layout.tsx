import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import VerveIntro from "../components/VerveIntro"; // NEW
import TurnstileGate from "../components/TurnstileGate";
import "./globals.css";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" });
const display = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Verve - AI Job Simulator",
  description:
    "Practise real interviews and workplace scenarios with AI characters and get evidence-based feedback.",
};

const themeScript = `try{var t=localStorage.getItem("theme")||"dark";document.documentElement.classList.toggle("dark",t==="dark")}catch(e){}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${sans.variable} ${display.variable} font-sans`}>
        <VerveIntro /> {/* NEW */}
        <TurnstileGate>{children}</TurnstileGate>
      </body>
    </html>
  );
}
