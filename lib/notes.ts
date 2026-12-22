import data from "@/content/notes.generated.json";
import type { Locale } from "@/lib/i18n";

// 1記事の多言語版（ja が原文。en / zh は翻訳）
export interface NoteLocale {
  title: string;
  excerpt: string; // 一覧・OGP 用の冒頭文
  html: string; // ビルド時に Markdown から変換済みの本文
}

export interface Note {
  slug: string; // ファイル名（URL になる）
  date: string; // 投稿日 YYYY-MM-DD（つぶやきは時刻付き）
  tags: string[];
  pinned?: boolean; // frontmatter「pinned: true」→ サイドバーの Pinned グループに表示
  notionId?: string; // Notion 同期由来の記事
  locales: Partial<Record<Locale, NoteLocale>>;
}

export interface NoteRow {
  slug: string;
  date: string;
  pinned: boolean;
  titles: Record<Locale, string>; // 画面の言語に合わせて選ぶ（無い言語は ja にフォールバック済み）
  excerpts: Record<Locale, string>; // 一覧の 2 行目（日付の横）
}

// 生成時に投稿日の新しい順へ並び替え済み
const notes = data as Note[];

export function getAllNotes(): Note[] {
  return notes;
}

export function getNoteBySlug(slug: string): Note | undefined {
  return notes.find((n) => n.slug === decodeURIComponent(slug));
}

// 指定言語の版を返す。なければ ja、それもなければ最初にある言語にフォールバックする。
export function localize(note: Note, locale: Locale): NoteLocale & { locale: Locale } {
  const available = Object.keys(note.locales) as Locale[];
  const pick: Locale = note.locales[locale] ? locale : note.locales.ja ? "ja" : available[0];
  const found = note.locales[pick] ?? { title: note.slug, excerpt: "", html: "" };
  return { ...found, locale: pick };
}

// 一覧表示用の軽い形（本文をクライアントに渡さない）
export function toNoteRow(note: Note): NoteRow {
  return {
    slug: note.slug,
    date: note.date,
    pinned: Boolean(note.pinned),
    titles: {
      ja: localize(note, "ja").title,
      en: localize(note, "en").title,
      zh: localize(note, "zh").title,
    },
    excerpts: {
      ja: localize(note, "ja").excerpt,
      en: localize(note, "en").excerpt,
      zh: localize(note, "zh").excerpt,
    },
  };
}
