import type { ReactNode } from "react";
import { Fraunces, Nunito } from "next/font/google";
import Providers from "./providers";
import "./globals.css";

// Warm humanist serif for display (vinyl-label, storybook feel) + a soft,
// rounded sans for body and data. Self-hosted by next/font.
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});
const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata = {
  title: "Reverie",
  description: "Your room, in music.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${nunito.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
