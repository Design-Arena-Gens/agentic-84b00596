import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daily Agent - Your Personal Assistant",
  description: "Track goals, routines, and get intelligent suggestions for your day",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
