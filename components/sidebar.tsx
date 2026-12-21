import Link from "next/link";
import { getAllNotes } from "@/lib/notes";
import { getMessages, type Locale } from "@/lib/i18n";
import { NotesList } from "./notes-list";
import { siteConfig, fullTitle } from "@/config/site";

// Mac 風の 🔴🟡🟢（装飾）
export function TrafficLights() {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      <span className="h-3 w-3 rounded-full border border-[#E0443E]/50 bg-[#FF5F57] shadow-sm" />
      <span className="h-3 w-3 rounded-full border border-[#D89E24]/50 bg-[#FEBC2E] shadow-sm" />
      <span className="h-3 w-3 rounded-full border border-[#1AAB29]/50 bg-[#28C840] shadow-sm" />
    </div>
  );
}

// PC 用の左サイドバー（Apple Notes 風）：🔴🟡🟢、タイトル、ノート一覧、下部に X
export function Sidebar({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const notes = getAllNotes().map(({ slug, title, date }) => ({ slug, title, date }));

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-80 flex-col border-r border-black/10 bg-[#F2F2F7] sm:flex">
      <div className="px-4 pb-2 pt-4">
        <TrafficLights />
      </div>
      <div className="px-4 pb-3 pt-1">
        <Link href="/notes" className="text-[15px] font-semibold tracking-tight text-gray-900">
          {fullTitle}
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-2">
        <NotesList notes={notes} locale={locale} />
      </div>

      <div className="border-t border-black/10 px-4 py-3 text-[12px] text-gray-500">
        <a
          href={siteConfig.x}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-gray-900"
        >
          X {siteConfig.xHandle}
        </a>
      </div>
    </aside>
  );
}
