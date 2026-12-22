# Claude 定期タスク用追記：Notion 保存と同時に GitHub へ push（サイト三言語化）

> 既存の Claude 定期タスク（Notion へ保存する処理）の末尾に、下記をそのまま追記する。
> 事前準備：claude.ai の コネクタ から GitHub 公式 MCP サーバー（リモート URL: https://api.githubcopilot.com/mcp/ ）を追加し、
> `Prophet-Samuel-Yuan/MySite` への Contents 読み書き権限のある PAT で認証する。

=====

【追加タスク】Notion への保存が終わったら、同じ文章を私のウェブサイト用に GitHub へも push してください。

■ 保存先
リポジトリ Prophet-Samuel-Yuan/MySite、ブランチ main、フォルダ content/notes/
1 記事 = 3 ファイル：
- <date>.ja.md（日本語原文）
- <date>.en.md（英語）
- <date>.zh.md（繁體中文・台湾用語）
<date> は Notion ページタイトルの日付（YYYY-MM-DD）。
push すると Cloudflare Pages が自動でデプロイされます（約 2 分）。サイト: https://samuelsojourn.com/notes

■ ファイル形式（3 ファイル共通。冒頭の frontmatter は title 以外一字一句同じこと）
---
title: <「YYYY-MM-DD｜」を除いた題名。en/zh は翻訳>
date: <YYYY-MM-DD>
notion_id: <今作った Notion ページの id>
notion_edited: <現在の時刻。例 2026-12-23T06:55:00.000Z>
---
（空行を 1 行置いて本文）

■ 本文の Markdown 規則
- 小見出しは「## 」（必要なら「### 」）
- 箇条書き「- 」、番号付きは「1. 」（すべて 1. でよい、自動採番）
- 引用は「> 」、強調は **太字**
- 補足（ヒント）は折りたたみ：
  <details>
  <summary>迷ったときのヒント</summary>

  （中身）

  </details>
- 表は GFM 表（1 行目ヘッダー、2 行目 |---|、数字はそのまま）
- 数式は ``` のコードブロックに、LaTeX を読める形に直して入れる（\frac{a}{b} → (a) / (b)、下标は _1）
- リンクは [文言](URL)
- 「返信」セクション（Claude の artifact への返信案内）はサイト版には書かない。「出典」は書く
- 原文にない内容・訳注・まとめを足さない

■ 翻訳の規則（en = 英語、zh = 台湾繁体字）
- 構造を 1:1 で対応させる（見出し・リスト数・太字・リンク URL・表の数字・コードブロックはそのまま）
- 口調：静かで誠実、販売トーンなし。英語は自然で平明、二人称 you。中国語は台湾用語（資訊・行程・旅客・體驗）
- 固定用語：
  今日の問い → Today's questions ／ 今天的問題
  確かめる／使う／越える → Check / Apply / Go beyond ／ 確認／運用／超越
  今日の小さな行動 → One small action today ／ 今天的一個小行動
  出典 → Sources ／ 出處
  迷ったときのヒント → A hint, if you're stuck ／ 卡住時的提示
- タイトル例：「冷たさは、温度ではない」→ Cold is not a temperature ／ 冷，不是溫度

■ push の方法
GitHub MCP ツール create_or_update_file を 3 回（branch: "main"、commit message: "Notion sync: <date> (<ja|en|zh>)"）。
同じ <date> のファイルが既に存在する場合は上書き（sha を指定して更新）。

■ 確認と報告
push の 2 分後：
curl -s -H 'Cookie: ***' https://samuelsojourn.com/notes/<date> → <h1> が英語、<article lang="en">
curl -s -H 'Cookie: locale=zh' https://samuelsojourn.com/notes/<date> → <article lang="zh-Hant">
最後に簡潔に報告：作成した 3 ファイル名、コミット、サイト確認結果。push できなかった場合はその理由（権限・ツール不在など）を明記。

=====
