import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PlayForge",
  description: "A game store for indie and small developers.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
