# 越境ノート｜Samuel

旅行業界で働く父親・クリスチャンが、旅・AI・信仰について実体験から書くノート。

Next.js 14 + Cloudflare Pages。記事はすべて `content/notes/` 内の Markdown ファイルです。データベースは使いません。

## 記事を追加する（これだけ）

1. `content/notes/` に `半角英数の名前.md` というファイルを置く
   - 例：`content/notes/first-note.md`
   - **ファイル名が URL になります**（`/notes/first-note`）。公開したあとは変えないでください
2. ファイルの先頭に `title`（タイトル）と `date`（投稿日）を書き、その下に本文を Markdown で書く

   ```md
   ---
   title: 記事のタイトル
   date: 2026-12-21
   ---

   ここから本文。Markdown が使えます。
   ```

3. GitHub の `main` に反映する（コミットして push、または GitHub のページ上で「Add file → Create new file」）

これだけで Cloudflare Pages が自動でビルドして公開します（1〜2 分）。

### ルール

- `date` は `YYYY-MM-DD` 形式の**投稿日**。一覧はこの日付の新しい順に並びます
- `title` または `date` がないとビルドが失敗し、**前のバージョンのまま公開されます**（失敗してもサイトは壊れません）
- タグは任意です。`tags: 旅, AI` のようにカンマ区切りで書けます
- 画像は `public/` に置いて `![説明](/ファイル名.jpg)` で貼れます

## ローカルで確認する

```bash
npm install
npm run dev
# → http://localhost:3000/notes
```

## 画面の仕組み（Apple Notes 風の2ペイン）

- **PC**：左サイドバー（🔴🟡🟢、タイトル、ノート一覧・選択中の項目は黄色、下部に X）＋ 右ペイン（自己紹介 or 記事本文、右上に言語切替）
- **モバイル**：上部バー（🔴🟡🟢＋タイトル＋言語切替）＋ 1カラム。トップページの下に一覧、記事ページには「← 戻る」

| ファイル | 役割 |
|---|---|
| `app/notes/layout.tsx` | 2ペインの骨格（モバイル上部バー、右ペインのツールバー） |
| `components/sidebar.tsx` | PC の左サイドバー（🔴🟡🟢・タイトル・一覧・X） |
| `components/notes-list.tsx` | ノート一覧（PC はサイドバー、モバイルはトップページ。選択中を黄色に） |
| `components/locale-switch.tsx` | 右上の言語切替（JA · EN · 中文）。選択は Cookie に保存 |
| `app/notes/page.tsx` | トップページ（自己紹介） |
| `app/notes/[slug]/page.tsx` | 記事本文 |
| `lib/i18n.ts` | 言語ごとの文言（ナビ・自己紹介・日付・説明文） |
| `config/site.ts` | サイト名・X の URL |
| `scripts/build-notes.mjs` | `content/notes/*.md` → `content/notes.generated.json` を生成（`next build` / `next dev` の起動時に自動実行。生成ファイルは Git に含めません） |

## 言語の方針

読者は日本・英語圏・台湾の人です。記事本文は日本語のまま、**右上の JA · EN · 中文**でサイトの「骨格」（ナビ・自己紹介・日付・空状態）を切り替えます。選択は Cookie に保存され、次回から同じ言語で開きます。記事を多言語で書きたいときは、同じファイルに見出しをつけて併記してください（例: `## EN` / `## 中文`）。

## 変更するときの場所

| 変えたいもの | 場所 |
|---|---|
| トップの自己紹介（日 / 英 / 繁中） | `lib/i18n.ts` の `ja.intro` / `en.intro` / `zh.intro` |
| ナビや空状態などの文言 | `lib/i18n.ts` の各言語ブロック |
| サイト名・X の URL | `config/site.ts` |
| 検索結果・OGP の説明文 | `lib/i18n.ts` の各言語の `description` |

## ライセンス

MIT。もとにしたのは [alanagoyal/alanagoyal](https://github.com/alanagoyal/alanagoyal)（Alana Goyal、MIT ライセンス）。
