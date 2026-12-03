import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Career Ops — Student Career Intelligence & Adaptive Roadmaps",
  description:
    "Structured onboarding, real Gemini career pathing, approval-gated roadmap revisions, and Opportunity Radar for university students.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
