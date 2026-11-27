import type { Metadata, Viewport } from "next";
import { MetaPixel } from "@/components/MetaPixel";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://pregnancy.trustexpertz.com",
  ),
  title: {
    default: "Healthy Pregnancy | Your 40-week companion",
    template: "%s | Healthy Pregnancy",
  },
  description:
    "A 140-page Indian pregnancy nutrition and wellness ebook with a 40-week journey, practical meal ideas and printable checklists.",
  applicationName: "Healthy Pregnancy",
  authors: [{ name: "Healthy Pregnancy" }],
  keywords: [
    "pregnancy diet guide",
    "Indian pregnancy nutrition",
    "pregnancy ebook",
    "healthy pregnancy meals",
    "40 weeks pregnancy guide",
  ],
  openGraph: {
    title: "Healthy Pregnancy | Your 40-week companion",
    description:
      "Nutrition, baby development and everyday pregnancy care — in one beautifully illustrated Indian pregnancy guide.",
    siteName: "Healthy Pregnancy",
    images: [
      {
        url: "/images/book-cover.webp",
        width: 760,
        height: 1083,
        alt: "Healthy Pregnancy ebook cover",
      },
    ],
    type: "website",
  },
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFF9F6",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <MetaPixel />
        {children}
      </body>
    </html>
  );
}
