import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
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
    <html lang="en" className={instrumentSans.variable}>
      <body className="min-h-screen bg-[#000000] font-sans text-white antialiased selection:bg-[#0C2042] selection:text-white">
        {children}
      </body>
    </html>
  );
}
