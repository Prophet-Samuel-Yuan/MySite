import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { siteConfig, fullTitle } from "@/config/site";
import { getLocale, getMessages, LOCALE_COOKIE, locales } from "@/lib/i18n";

// Cloudflare Pages で動かすために必須
export const runtime = "edge";

const OG_LOCALE = { ja: "ja_JP", en: "en_US", zh: "zh_TW" } as const;

// 言語は Cookie で切り替わるため、<title> と説明文もリクエストごとに決める
export async function generateMetadata(): Promise<Metadata> {
  const locale = getLocale(cookies().get(LOCALE_COOKIE)?.value);
  const description = getMessages(locale).description;
  return {
    metadataBase: new URL(siteConfig.url),
    title: fullTitle,
    description,
    openGraph: {
      title: fullTitle,
      description,
      url: `${siteConfig.url}/notes`,
      siteName: siteConfig.title,
      locale: OG_LOCALE[locale],
      type: "website",
    },
    twitter: {
      card: "summary",
      title: fullTitle,
      description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = getLocale(cookies().get(LOCALE_COOKIE)?.value);
  const lang = locales.find((l) => l.code === locale)?.lang ?? "ja";

  return (
    <html lang={lang}>
      <body className="min-h-screen bg-white text-zinc-800">{children}</body>
    </html>
  );
}
