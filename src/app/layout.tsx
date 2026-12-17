import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DocGuard — contract & document risk scanner",
  description:
    "Demo MVP: automated document risk analysis with flexible monetization (free preview, one-time report, subscription).",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
