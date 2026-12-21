import type { Metadata } from "next";
import "./globals.css";
import { siteConfig, fullTitle } from "@/config/site";

// Cloudflare Pages で動かすために必須
export const runtime = "edge";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: fullTitle,
  description: siteConfig.description,
  openGraph: {
    title: fullTitle,
    description: siteConfig.description,
    url: `${siteConfig.url}/notes`,
    siteName: siteConfig.title,
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: fullTitle,
    description: siteConfig.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-white text-zinc-800">{children}</body>
    </html>
  );
}
