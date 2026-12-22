# 越境ノート｜Samuel

旅行業界で働く父親・クリスチャンが、旅・AI・信仰について実体験から書くノート。

Next.js 14 + Cloudflare Pages。記事はすべて `content/notes/` 内の Markdown ファイルです。データベースは使いません。

## 記事を追加する（これだけ）

1. `content/notes/` に `半角英数の名前.md` というファイルを置く
   - 例：`content/notes/first-note.md`
   - **ファイル名が URL になります**（`/notes/first-note`）。公開したあとは変えないでください
   - 多言語にする場合は `first-note.ja.md` / `first-note.en.md` / `first-note.zh.md` と、同じ名前に言語サフィックスを付けて並べます（ja が原文。無い言語は ja にフォールバック）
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
| `scripts/build-notes.mjs` | `content/notes/*.md` と `content/tsubuyaki/*.md` → `content/*.generated.json` を生成（`next build` / `next dev` の起動時に自動実行。生成ファイルは Git に含めません） |
| `scripts/notion-to-md.py` | Notion のブロック JSON から `.ja.md` を生成する変換スクリプト（Notion 同期用。`python3 scripts/notion-to-md.py input.json content/notes`） |

## つぶやき（Fleeting thoughts / 隨想）

サイドバーの「自己紹介」の下にある行。ちょっと思ったことを短く載せる場所で、`/tsubuyaki` に新しい順で並びます（一番上が最新）。

- `content/tsubuyaki/<YYYY-MM-DD-HHMM>.ja.md`（＋ `.en.md` / `.zh.md`）に 1 件 = 3 ファイル。時刻は日本時間
- frontmatter は `date: 2026-12-22 09:30` だけ（タイトル不要）。本文は普通の Markdown（改行・リンク可）
- 翻訳が無い言語は日本語を表示（ノートと同じ仕組み）
- Grok に送って更新してもらう場合の手順は `docs/grok-tsubuyaki-task.md`

## Notion からの同期（越境ノート）

Notion の「越境ノート」ページ（毎日 1 サブページ、タイトル `YYYY-MM-DD｜題名`）が原文です。同期の流れ：

1. Notion の子ページ一覧を取得し、新規・更新されたページだけ本文ブロックを取る（toggle / table の中身も）
2. `scripts/notion-to-md.py` で `<日付>.ja.md` を生成（「返信」セクションはサイト版では落とす）
3. 英語・繁體中文に翻訳して `<日付>.en.md` / `<日付>.zh.md` を書く（frontmatter は ja と同じ、title のみ翻訳）
4. `npm run build` で確認 → GitHub へ push → Cloudflare Pages が自動デプロイ

frontmatter の `notion_id` と `notion_edited` は、次回の同期で「更新されたかどうか」を判定するために使います。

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
