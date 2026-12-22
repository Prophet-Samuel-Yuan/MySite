import data from "@/content/tsubuyaki.generated.json";
import { localize, type Note } from "@/lib/notes";

// 「つぶやき」（ちょっと思ったこと）。1 件 = content/tsubuyaki/<YYYY-MM-DD-HHMM>.{ja,en,zh}.md
// データの形はノートと同じ（locales ごとの title / excerpt / html）なので localize() を使い回す。
export type Thought = Note;

const thoughts = data as Thought[];

// 生成時に新しい順へ並び替え済み
export function getThoughts(): Thought[] {
  return thoughts;
}

export function localizeThought(thought: Thought, locale: Parameters<typeof localize>[1]) {
  return localize(thought, locale);
}
