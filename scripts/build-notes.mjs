// content/notes/*.md を読み込んで content/notes.generated.json を生成する。
// next.config.mjs の読み込み時に実行されるので、`next build` / `next dev` のたびに自動で更新される。
//
// Markdown → HTML の変換もここ（ビルド時）で済ませる。
// そのためブラウザ側に Markdown ライブラリを読み込む必要がなく、記事ページが軽い。
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const notesDir = join(root, "content", "notes");
const outFile = join(root, "content", "notes.generated.json");

marked.setOptions({ gfm: true, breaks: false });

function toHtml(body) {
  return marked
    .parse(body, { async: false })
    .trim()
    // 外部リンクは新しいタブで開く / 画像は遅延読み込み
    .replace(/<a href="http/g, '<a target="_blank" rel="noopener noreferrer" href="http')
    .replace(/<img /g, '<img loading="lazy" decoding="async" ');
}

// 一覧カード・OGP 用に、本文の冒頭を平文にして切り出す
function toExcerpt(body, max = 120) {
  const text = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_~`>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? text.slice(0, max) + "…" : text;
}

// --- 区切りのフロントマター（title / date / tags）を最小限の書式で読む
function parseFrontmatter(raw, file) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) {
    return { meta: {}, body: raw };
  }
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const idx = line.indexOf(":");
    if (idx === -1) {
      throw new Error(
        `content/notes/${file}: フロントマターは「title: 値」の形で書いてください（問題のある行: "${line}"）`
      );
    }
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (/^\[.*\]$/.test(value)) value = value.slice(1, -1); // tags: [a, b]
    if (/^["'].*["']$/.test(value)) value = value.slice(1, -1);
    meta[key] = value;
  }
  return { meta, body: raw.slice(m[0].length) };
}

export function buildNotes() {
  let files = [];
  try {
    files = readdirSync(notesDir).filter((f) => f.endsWith(".md")).sort();
  } catch {
    // content/notes/ が無ければ 0 件として扱う
  }

  const notes = files.map((file) => {
    const slug = file.replace(/\.md$/, "");
    const { meta, body } = parseFrontmatter(readFileSync(join(notesDir, file), "utf8"), file);
    if (!meta.title) {
      throw new Error(`content/notes/${file}: title がありません。先頭に「title: タイトル」を書いてください。`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date || "")) {
      throw new Error(`content/notes/${file}: date は「date: 2026-12-21」のように YYYY-MM-DD 形式で書いてください。`);
    }
    const tags = meta.tags
      ? meta.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];
    return {
      slug,
      title: meta.title,
      date: meta.date,
      tags,
      excerpt: toExcerpt(body),
      html: toHtml(body),
    };
  });

  // 投稿日の新しい順（同日は slug の降順）
  notes.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.slug < b.slug ? 1 : -1;
  });

  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(notes, null, 2) + "\n");
  return notes;
}

// `npm run notes` で単体実行したときのために出力する
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const notes = buildNotes();
  console.log(`content/notes.generated.json を生成しました（${notes.length} 件）`);
}
