import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/space-grotesk";
import { AnalyticsTracker } from "@/components/analytics/analytics-tracker";
import "./globals.css";

export const metadata: Metadata = {
  applicationName: "Fullside",
  title: {
    default: "Fullside — Pickup games, organized",
    template: "%s · Fullside",
  },
  description:
    "Run private pickup games for any sport. Clubs, games, payments and waitlists, all in one app.",
};

export const viewport: Viewport = {
  themeColor: "#08080A",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // A nonce must be fresh for each document, never reused from a static cache.
  await connection();
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <AnalyticsTracker />
        {children}
      </body>
    </html>
  );
}
