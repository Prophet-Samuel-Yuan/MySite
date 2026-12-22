import Link from "next/link";
import { cookies } from "next/headers";
import { Sidebar, TrafficLights } from "@/components/sidebar";
import { LocaleSwitch } from "@/components/locale-switch";
import { getLocale, LOCALE_COOKIE } from "@/lib/i18n";
import { fullTitle } from "@/config/site";

export const runtime = "edge";

// Apple Notes 風の2ペイン構成：
//  PC   = 左サイドバー（ノート一覧）＋ 右ペイン（本文・自己紹介、右上に言語切替）
//  モバイル = 上部バー（🔴🟡🟢＋タイトル＋言語切替）＋ 1カラム本文（一覧はトップページ内）
export default async function NotesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = getLocale(cookies().get(LOCALE_COOKIE)?.value);

  return (
    <div className="min-h-screen bg-white">
      {/* モバイル：上部バー */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-black/10 bg-[#F2F2F7]/95 px-4 py-2.5 backdrop-blur sm:hidden">
        <div className="flex items-center gap-3">
          <TrafficLights />
          <Link href="/notes" className="text-[13px] font-semibold tracking-tight text-gray-900">
            {fullTitle}
          </Link>
        </div>
        <LocaleSwitch current={locale} />
      </header>

      {/* PC：左サイドバー */}
      <Sidebar locale={locale} />

      <main className="sm:pl-80">
        {/* PC：右ペインのツールバー（右上に言語切替） */}
        <div className="sticky top-0 z-30 hidden h-11 items-center justify-end border-b border-black/5 bg-white/80 px-6 backdrop-blur sm:flex">
          <LocaleSwitch current={locale} />
        </div>
        <div className="mx-auto w-full max-w-2xl px-5 py-8 sm:px-8 sm:py-12">{children}</div>
      </main>
    </div>
  );
}
