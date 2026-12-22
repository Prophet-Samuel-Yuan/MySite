import { cookies } from "next/headers";
import { getThoughts, localizeThought } from "@/lib/tsubuyaki";
import { getLocale, getMessages, formatDateTime, locales, type Locale } from "@/lib/i18n";

export const runtime = "edge";

const htmlLang = (locale: Locale) => locales.find((l) => l.code === locale)?.lang ?? "ja";

// つぶやき：新しい順に並ぶ。一番上が最新の一件。
export default function TsubuyakiPage() {
  const locale = getLocale(cookies().get("locale")?.value);
  const t = getMessages(locale);
  const thoughts = getThoughts();

  return (
    <section>
      <h1 className="mb-8 text-[11px] font-semibold tracking-wide text-gray-500">{t.tsubuyaki}</h1>

      {thoughts.length === 0 && <p className="text-[14px] text-gray-400">{t.tsubuyakiEmpty}</p>}

      <ol className="flex flex-col gap-9">
        {thoughts.map((thought) => {
          const { locale: used, html } = localizeThought(thought, locale);
          return (
            <li
              key={thought.slug}
              lang={htmlLang(used)}
              className="border-b border-black/5 pb-9 last:border-b-0 last:pb-0"
            >
              <time dateTime={thought.date.replace(" ", "T")} className="block text-[12px] text-gray-500">
                {formatDateTime(thought.date, locale)}
              </time>
              {/* 本文はビルド時に Markdown → HTML 変換済み（content/tsubuyaki/*.md は自分で書いたものだけ） */}
              <div className="prose mt-2" dangerouslySetInnerHTML={{ __html: html }} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
