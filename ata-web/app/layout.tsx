import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Atā - Skill Trading Platform",
  description:
    "Match with learning partners, trade skills, and grow together through live video sessions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-cream text-charcoal font-body antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
