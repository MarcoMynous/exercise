import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dream Body — Luxury Fitness, Personal Coaching & Nutrition",
  description:
    "Intentional training, nourishing recipes and personal guidance for a stronger, healthier and more confident you.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Manrope:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-cream text-ink selection:bg-burgundy/15 selection:text-burgundy">
        {children}
      </body>
    </html>
  );
}
