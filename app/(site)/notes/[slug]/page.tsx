import Link from "next/link";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getAllNotes, getNoteBySlug, localize } from "@/lib/notes";
import { getLocale, getMessages, formatDate, LOCALE_COOKIE, locales, type Locale } from "@/lib/i18n";
import { siteConfig } from "@/config/site";

export const runtime = "edge";
export const dynamicParams = false;

const htmlLang = (locale: Locale) => locales.find((l) => l.code === locale)?.lang ?? "ja";
const ogLocale = { ja: "ja_JP", en: "en_US", zh: "zh_TW" } as const;

export function generateStaticParams() {
  return getAllNotes().map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const note = getNoteBySlug(params.slug);
  if (!note) return {};
  const locale = getLocale(cookies().get(LOCALE_COOKIE)?.value);
  const { title, excerpt } = localize(note, locale);
  const pageTitle = `${title}｜${siteConfig.title}`;
  return {
    title: pageTitle,
    description: excerpt,
    openGraph: {
      title: pageTitle,
      description: excerpt,
      type: "article",
      publishedTime: note.date,
      url: `${siteConfig.url}/notes/${note.slug}`,
      locale: ogLocale[locale],
    },
    twitter: {
      card: "summary",
      title: pageTitle,
      description: excerpt,
    },
  };
}

export default function NotePage({ params }: { params: { slug: string } }) {
  const note = getNoteBySlug(params.slug);
  if (!note) notFound();

  const locale = getLocale(cookies().get(LOCALE_COOKIE)?.value);
  const t = getMessages(locale);
  // 画面の言語に合わせた版（無ければ日本語にフォールバック）
  const { locale: used, title, html } = localize(note, locale);

  return (
    <article lang={htmlLang(used)}>
      {/* モバイルのみ（PC は左サイドバーが常に見える） */}
      <Link
        href="/notes"
        className="text-[13px] text-gray-500 transition-colors hover:text-gray-900 sm:hidden"
      >
        {t.back}
      </Link>

      <header className="mb-8 mt-6 sm:mt-0">
        <h1 className="text-[22px] font-semibold leading-snug text-gray-900 sm:text-2xl">
          {title}
        </h1>
        <time dateTime={note.date} className="mt-2 block text-[13px] text-gray-500">
          {formatDate(note.date, locale)}
        </time>
      </header>

      {/* 本文はビルド時に Markdown → HTML 変換済み（content/notes/*.md は自分で書いたものだけ） */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />

      {/* モバイルのみ：X へのリンク（PC はサイドバー下部） */}
      <footer className="mt-14 border-t border-black/10 pt-6 text-[14px] text-gray-600 sm:hidden">
        <p>
          X:{" "}
          <a
            href={siteConfig.x}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900"
          >
            {siteConfig.xHandle}
          </a>
          <span className="ml-1 text-gray-500">{t.dm}</span>
        </p>
      </footer>
    </article>
  );
}
