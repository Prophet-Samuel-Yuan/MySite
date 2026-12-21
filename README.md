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

## 仕組み

- `scripts/build-notes.mjs` が `content/notes/*.md` を読み、`content/notes.generated.json` を生成します。`next build` / `next dev` の起動時に自動で実行され、生成ファイルは Git に含めません
- `app/notes/page.tsx` … トップページ（自己紹介・記事一覧・X と連絡先）
- `app/notes/[slug]/page.tsx` … 記事本文
- `components/sidebar.tsx` … サイドバー（About / Notes / X の3つだけ）
- `config/site.ts` … サイト名・説明文・X の URL

## 言語の方針

読者は日本・英語圏・台湾の人です。記事本文は翻訳せず日本語のまま、サイトの「骨格」だけを誰にでも分かる形にしています（言語切り替えボタンはありません）。

- ナビゲーションは英語（About / Notes / X）、日付は `2026.12.21` 表記
- トップの自己紹介は、日本語（主）→ 英語 → 繁體中文 の順で並べて表示
- 記事を多言語で書きたいときは、同じファイルに見出しをつけて併記してください（例: `## EN` / `## 中文`）

## 変更するときの場所

| 変えたいもの | 場所 |
|---|---|
| トップの自己紹介（4行） | `app/notes/page.tsx` の `intro.ja` |
| 自己紹介の英語訳・繁體中文訳 | `app/notes/page.tsx` の `intro.en` / `intro.zh` |
| サイト名・説明文（検索結果・OGP に使われる） | `config/site.ts` |
| X のリンク | `config/site.ts` の `x` / `xHandle` |

## ライセンス

MIT。もとにしたのは [alanagoyal/alanagoyal](https://github.com/alanagoyal/alanagoyal)（Alana Goyal、MIT ライセンス）。
