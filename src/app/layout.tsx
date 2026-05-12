import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://measuremate.vercel.app"),
  title: {
    default: "MeasureMate | One Tool. Every Measurement.",
    template: "%s | MeasureMate"
  },
  description:
    "MeasureMate is a compact adjustable measuring cup for modern kitchens, hostel students, bakers, and busy home cooks.",
  keywords: [
    "MeasureMate",
    "adjustable measuring cup",
    "kitchen product",
    "baking tools",
    "space saving kitchen"
  ],
  authors: [{ name: "MeasureMate" }],
  creator: "MeasureMate",
  openGraph: {
    title: "MeasureMate | One Tool. Every Measurement.",
    description:
      "Replace every measuring cup with one compact adjustable measuring tool.",
    url: "https://measuremate.vercel.app",
    siteName: "MeasureMate",
    images: [
      {
        url: "/images/measuremate-collage.png",
        width: 1536,
        height: 1024,
        alt: "MeasureMate adjustable measuring cup product views"
      }
    ],
    locale: "en_US",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "MeasureMate | One Tool. Every Measurement.",
    description:
      "A compact adjustable measuring cup designed for clean, fast kitchen prep.",
    images: ["/images/measuremate-collage.png"]
  },
  icons: {
    icon: "/favicon.svg"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#121922"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
