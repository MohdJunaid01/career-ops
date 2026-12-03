import type { Metadata } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Career Ops — Student Career Intelligence & Adaptive Roadmaps",
  description:
    "Structured onboarding from Class 10 through university, adaptive skill-tree roadmaps, project & certificate verification, and official Opportunity Radar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${instrumentSans.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#000000] font-sans text-[#eef0f5] antialiased selection:bg-[#0c2042] selection:text-white">
        {children}
      </body>
    </html>
  );
}
