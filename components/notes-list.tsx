"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getMessages, formatDate, type Locale } from "@/lib/i18n";
import type { NoteRow } from "@/lib/notes";

// Apple Notes 風のノート一覧。PC は左サイドバー、モバイルはトップページに表示する。
// 現在開いている項目は黄色くハイライトする。タイトルは画面の言語に合わせて切り替わる。
export function NotesList({
  notes,
  locale,
  showAbout = true,
}: {
  notes: NoteRow[];
  locale: Locale;
  showAbout?: boolean;
}) {
  const pathname = usePathname();
  const t = getMessages(locale);

  const rowClass = (selected: boolean) =>
    `flex flex-col gap-0.5 rounded-lg px-3 py-2 transition-colors ${
      selected ? "bg-[#FEDE4B]" : "hover:bg-black/5"
    }`;

  return (
    <nav className="flex flex-col gap-0.5">
      {showAbout && (
        <Link href="/notes" className={rowClass(pathname === "/notes")}>
          <span className="truncate text-[13px] font-semibold leading-snug text-gray-900">{t.about}</span>
        </Link>
      )}
      {/* つぶやき（ちょっと思ったこと）。PC・モバイルともに一覧の上に置く */}
      <Link href="/tsubuyaki" className={rowClass(pathname === "/tsubuyaki")}>
        <span className="truncate text-[13px] font-semibold leading-snug text-gray-900">{t.tsubuyaki}</span>
      </Link>
      {showAbout && <div className="my-1 border-t border-black/10" aria-hidden="true" />}
      {showAbout && (
        <h2 className="px-3 pb-1 pt-2 text-[11px] font-semibold tracking-wide text-gray-500">{t.notes}</h2>
      )}
      {notes.map((note) => {
        const href = `/notes/${note.slug}`;
        return (
          <Link key={note.slug} href={href} className={rowClass(pathname === href)}>
            <span className="truncate text-[13px] font-semibold leading-snug text-gray-900">
              {note.titles[locale]}
            </span>
            <span className="text-[12px] text-gray-500">{formatDate(note.date, locale)}</span>
          </Link>
        );
      })}
      {notes.length === 0 && <p className="px-3 py-2 text-[12px] text-gray-400">{t.empty}</p>}
    </nav>
  );
}
