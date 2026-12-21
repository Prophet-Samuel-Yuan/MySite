import Link from "next/link";
import { fullTitle } from "@/config/site";

// サイドバーの項目はこの3つだけ（日本・英語圏・台湾のどの読者にも分かる英語ラベル）
const items = [
  { href: "/notes#about", label: "About" },
  { href: "/notes#notes", label: "Notes" },
  { href: "/notes#contact", label: "X" },
];

export default function Sidebar() {
  return (
    <>
      {/* モバイル：上部に横並びのナビ（1カラム） */}
      <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-zinc-200 bg-white/95 px-5 py-3 sm:hidden">
        <Link href="/notes" className="text-[13px] font-semibold tracking-tight text-zinc-900">
          {fullTitle}
        </Link>
        <nav className="flex items-center gap-4 text-[13px] text-zinc-600">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-zinc-900">
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* PC：左サイドバー（白基調・装飾なし） */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-zinc-200 bg-white px-6 py-10 sm:flex">
        <Link href="/notes" className="text-[15px] font-semibold tracking-tight text-zinc-900">
          {fullTitle}
        </Link>
        <nav className="mt-8 flex flex-col gap-1">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="-mx-2 rounded-md px-2 py-1.5 text-[15px] text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}
