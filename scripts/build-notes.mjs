// content/{notes,tsubuyaki}/*.md を読み込んで content/*.generated.json を生成する。
// next.config.mjs の読み込み時に実行されるので、`next build` / `next dev` のたびに自動で更新される。
//
// ファイル名の規則（両コレクション共通）：
//   <slug>.md                          … 1言語だけ（日本語として扱う）
//   <slug>.ja.md / .en.md / .zh.md     … 同じ記事の多言語版（ja が原文・フォールバック）
// Markdown → HTML の変換もここ（ビルド時）で済ませるので、ブラウザ側は軽い。
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const COLLECTIONS = {
  // ノート：タイトル必須、投稿日のみ（YYYY-MM-DD）
  notes: { dir: join(root, "content", "notes"), out: join(root, "content", "notes.generated.json"), titleRequired: true },
  // つぶやき：タイトル不要、日付に時刻を含めてよい（YYYY-MM-DD HH:MM、日本時間）
  tsubuyaki: { dir: join(root, "content", "tsubuyaki"), out: join(root, "content", "tsubuyaki.generated.json"), titleRequired: false },
};

marked.setOptions({ gfm: true, breaks: false });

function toHtml(body) {
  return marked
    .parse(body, { async: false })
    .trim()
    // 外部リンクは新しいタブで開く / 画像は遅延読み込み
    .replace(/<a href="http/g, '<a target="_blank" rel="noopener noreferrer" href="http')
    .replace(/<img /g, '<img loading="lazy" decoding="async" ');
}

// 一覧・OGP 用に、本文の冒頭を平文にして切り出す
function toPlain(body) {
  return body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_~`>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function toExcerpt(body, max = 120) {
  const text = toPlain(body);
  return text.length > max ? text.slice(0, max) + "…" : text;
}

// --- 区切りのフロントマター（title / date / tags / notion_id ...）を最小限の書式で読む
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
        `content/${file}: フロントマターは「title: 値」の形で書いてください（問題のある行: "${line}"）`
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

// 2026-12-15.ja.md → { slug: "2026-12-15", locale: "ja" } ／ first-note.md → { slug, locale: "ja" }
function parseFileName(file) {
  const m = file.match(/^(.+?)(?:\.(ja|en|zh))?\.md$/);
  return m ? { slug: m[1], locale: m[2] || "ja" } : null;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}( \d{2}:\d{2})?$/;

function buildCollection(name) {
  const { dir, out, titleRequired } = COLLECTIONS[name];
  const rel = (file) => `${name}/${file}`;

  let files = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".md")).sort();
  } catch {
    // ディレクトリが無ければ 0 件として扱う
  }

  const bySlug = new Map();

  for (const file of files) {
    const parsed = parseFileName(file);
    if (!parsed) continue;
    const { slug, locale } = parsed;
    const { meta, body } = parseFrontmatter(readFileSync(join(dir, file), "utf8"), rel(file));
    let title = meta.title || "";
    if (!title) {
      if (titleRequired) {
        throw new Error(`content/${rel(file)}: title がありません。先頭に「title: タイトル」を書いてください。`);
      }
      title = toPlain(body).slice(0, 30) || slug; // つぶやきは冒頭をタイトル代わりに
    }
    if (!DATE_RE.test(meta.date || "")) {
      throw new Error(`content/${rel(file)}: date は「date: 2026-12-21」または「date: 2026-12-21 09:30」の形で書いてください。`);
    }

    let entry = bySlug.get(slug);
    if (!entry) {
      entry = {
        slug,
        date: meta.date,
        tags: [],
        pinned: false,
        notionId: undefined,
        locales: {},
      };
      bySlug.set(slug, entry);
    } else if (entry.date !== meta.date) {
      throw new Error(`content/${rel(file)}: date が同じ slug の別ファイルと一致しません（${entry.date}）。`);
    }
    // pinned / tags / notion_id はどの言語ファイルに書いてあってもよい（ja を優先）
    const authoritative = locale === "ja";
    if (meta.pinned !== undefined && (authoritative || !entry.pinned)) entry.pinned = meta.pinned === "true";
    if (meta.tags && (authoritative || entry.tags.length === 0)) {
      entry.tags = meta.tags.split(",").map((t) => t.trim()).filter(Boolean);
    }
    if (meta.notion_id && (authoritative || !entry.notionId)) entry.notionId = meta.notion_id;
    if (entry.locales[locale]) {
      throw new Error(`content/${rel(file)}: 同じ slug・言語のファイルが重複しています。`);
    }
    // 本文の先頭が日付だけの行（Notion からの取り込みで残りがち）なら、表示の日付と重複するので落とす
    const cleanBody = body.replace(/^\s*\d{4}-\d{2}-\d{2}\s*\n+/, "");
    entry.locales[locale] = { title, excerpt: toExcerpt(cleanBody), html: toHtml(cleanBody) };
  }

  const items = [...bySlug.values()];

  // 投稿日の新しい順（同日は slug の降順）
  items.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.slug < b.slug ? 1 : -1;
  });

  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(items, null, 2) + "\n");
  return items;
}

export function buildNotes() {
  return buildCollection("notes");
}

export function buildTsubuyaki() {
  return buildCollection("tsubuyaki");
}

export function buildAll() {
  buildNotes();
  buildTsubuyaki();
}

// `node scripts/build-notes.mjs` で単体実行したときのために出力する
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const name of Object.keys(COLLECTIONS)) {
    const items = buildCollection(name);
    const langFiles = items.reduce((n, x) => n + Object.keys(x.locales).length, 0);
    console.log(`content/${name}.generated.json を生成しました（${items.length} 件・${langFiles} 言語ファイル）`);
  }
}
