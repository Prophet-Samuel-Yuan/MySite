"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { getMessages, formatMonth, formatDateShort, type Locale } from "@/lib/i18n";
import type { NoteRow } from "@/lib/notes";

// Apple Notes 風のノート一覧。PC は左サイドバー、モバイルはトップページに表示する。
// 上から「自己紹介」「つぶやき」、その下に Pinned グループ → 月別グループ（見出し＋行ごとの区切り線）。
// 現在開いている項目は黄色くハイライトする。タイトル・摘要は画面の言語に合わせて切り替わる。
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

  const { pinned, months } = useMemo(() => {
    const pinned = notes.filter((n) => n.pinned);
    const months: { month: string; rows: NoteRow[] }[] = [];
    for (const n of notes) {
      if (n.pinned) continue;
      const month = n.date.slice(0, 7); // "2026-12"
      const last = months[months.length - 1];
      if (last && last.month === month) last.rows.push(n);
      else months.push({ month, rows: [n] });
    }
    return { pinned, months };
  }, [notes]);

  const pillClass = (selected: boolean) =>
    `flex flex-col gap-0.5 rounded-lg px-3 py-2 transition-colors ${
      selected ? "bg-[#FEDE4B]" : "hover:bg-black/5"
    }`;

  const rowClass = (selected: boolean) =>
    `block rounded-lg border-b border-black/10 px-3 py-2.5 transition-colors last:border-b-0 ${
      selected ? "bg-[#FEDE4B]" : "hover:bg-black/5"
    }`;

  const Row = ({ note }: { note: NoteRow }) => {
    const href = `/notes/${note.slug}`;
    return (
      <Link href={href} className={rowClass(pathname === href)}>
        <span className="block truncate text-[15px] font-semibold leading-snug text-gray-900">
          {note.titles[locale]}
        </span>
        <span className="mt-0.5 block truncate text-[12px] leading-snug text-gray-500">
          {formatDateShort(note.date, locale)}
          <span className="ml-3 text-gray-400">{note.excerpts[locale]}</span>
        </span>
      </Link>
    );
  };

  const Section = ({ title, rows }: { title: string; rows: NoteRow[] }) => (
    <section>
      <h2 className="border-b border-black/10 px-3 pb-2 text-[18px] font-bold tracking-tight text-gray-900">
        {title}
      </h2>
      <div className="mx-2">
        {rows.map((note) => (
          <Row key={note.slug} note={note} />
        ))}
      </div>
    </section>
  );

  return (
    <nav className="flex flex-col pb-3">
      {showAbout && (
        <Link href="/notes" className={pillClass(pathname === "/notes")}>
          <span className="truncate text-[15px] font-semibold leading-snug text-gray-900">{t.about}</span>
        </Link>
      )}
      {/* つぶやき（ちょっと思ったこと）。PC・モバイルともに一覧の上に置く */}
      <Link href="/tsubuyaki" className={pillClass(pathname === "/tsubuyaki")}>
        <span className="truncate text-[15px] font-semibold leading-snug text-gray-900">{t.tsubuyaki}</span>
      </Link>

      {pinned.length > 0 && <Section title={t.pinned} rows={pinned} />}
      {months.map(({ month, rows }) => (
        <Section key={month} title={formatMonth(month, locale)} rows={rows} />
      ))}

      {notes.length === 0 && <p className="px-3 py-2 text-[12px] text-gray-400">{t.empty}</p>}
    </nav>
  );
}
