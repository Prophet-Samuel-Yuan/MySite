import data from "@/content/notes.generated.json";

export interface Note {
  slug: string; // ファイル名（URL になる）
  title: string;
  date: string; // 投稿日 YYYY-MM-DD
  tags: string[];
  excerpt: string; // 一覧カード・OGP 用の冒頭文
  html: string; // ビルド時に Markdown から変換済みの本文
}

// 生成時に投稿日の新しい順へ並び替え済み
const notes = data as Note[];

export function getAllNotes(): Note[] {
  return notes;
}

export function getNoteBySlug(slug: string): Note | undefined {
  return notes.find((n) => n.slug === decodeURIComponent(slug));
}

// "2026-12-21" → "2026.12.21"（どの言語の読者にも読める表記）
export function formatDate(date: string): string {
  return date.replace(/-/g, ".");
}
