import { cookies } from "next/headers";
import { getAllNotes } from "@/lib/notes";
import { getLocale, getMessages, LOCALE_COOKIE } from "@/lib/i18n";
import { NotesList } from "@/components/notes-list";
import { siteConfig } from "@/config/site";

export const runtime = "edge";

// トップページ（右ペイン）＝ 自己紹介。PC の一覧は左サイドバー、モバイルはこの下に置く。
export default function NotesPage() {
  const locale = getLocale(cookies().get(LOCALE_COOKIE)?.value);
  const t = getMessages(locale);
  const notes = getAllNotes().map(({ slug, title, date }) => ({ slug, title, date }));

  return (
    <div>
      <section>
        <h1 className="text-[17px] font-medium leading-[1.95] text-gray-900 sm:text-lg">
          {t.intro.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="mt-6 text-[14px] text-gray-500">
          X:{" "}
          <a
            href={siteConfig.x}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900"
          >
            {siteConfig.xHandle}
          </a>
          <span className="ml-1">{t.dm}</span>
        </p>
      </section>

      {/* モバイルのみ：ノート一覧（PC は左サイドバー） */}
      <section className="mt-10 border-t border-black/10 pt-4 sm:hidden">
        <h2 className="px-3 pb-1 text-[11px] font-semibold tracking-wide text-gray-500">{t.notes}</h2>
        <NotesList notes={notes} locale={locale} showAbout={false} />
      </section>
    </div>
  );
}
