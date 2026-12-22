# Grok 用追加プロンプト：つぶやき（Fleeting thoughts / 隨想）をサイトに載せる

> Grok の GitHub 接続が使える状態で、Samuel から「つぶやき」として送られた短い文章をサイトに反映する。
> これは定時タスクではなく、Samuel が文章を送ってきたときに毎回実行する処理。

=====

【タスク】私が送った短い感想・ひとことを、私のウェブサイトの「つぶやき」欄に三言語で載せてください。

■ 保存先
リポジトリ Prophet-Samuel-Yuan/MySite、ブランチ main、フォルダ content/tsubuyaki/
1 件 = 3 ファイル（ファイル名は日本時間の投稿日時）：
- <YYYY-MM-DD-HHMM>.ja.md（日本語）
- <YYYY-MM-DD-HHMM>.en.md（英語）
- <YYYY-MM-DD-HHMM>.zh.md（繁體中文・台湾用語）
例：2026-12-22-0930.ja.md
push すると Cloudflare Pages が自動デプロイされ、約 2 分後に https://samuelsojourn.com/tsubuyaki の一番上に新しい順で表示されます。

■ ファイル形式（frontmatter は date だけ。3 ファイル完全一致）
---
date: <YYYY-MM-DD HH:MM>（日本時間）
---
（空行を 1 行置いて本文）

■ 本文のルール
- 私が送った文章をそのまま載せる。内容を足したり削ったりまとめたりしない。誤字だけ直してよい
- 短い段落はそのまま段落にする。改行は維持する
- リンクがあれば [文言](URL)、強調は **太字**
- タイトルは付けない（サイト側が日付だけ表示する）

■ 翻訳（en / zh）
- 構造を 1:1 で対応（段落数・改行・リンク URL はそのまま）
- 口調：静かで誠実。英語は自然で平明、中国語は台湾繁体字（資訊・行程・旅客 などの台湾用語）
- 原文にない内容・訳注を足さない
- 元の文章が日本語でも中国語でも英語でも、ja / en / zh の 3 ファイルを作る

■ 手順
1. 3 ファイルを GitHub MCP の create_or_update_file で main に push（commit message: "tsubuyaki: <YYYY-MM-DD HH:MM>"）
2. 2 分後、curl -s -H 'Cookie: ***' https://samuelsojourn.com/tsubuyaki に新しい文章があることを確認
3. 簡潔に報告：作成したファイル名、コミット、サイト確認結果

=====
