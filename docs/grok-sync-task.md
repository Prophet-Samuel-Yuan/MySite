# Grok 定时任务：Notion「越境ノート」→ 网站三语同步

> 复制下面「=====」之间的全部内容作为 Grok 定时任务的提示词。
> 建议时间：每天 09:00（日本时间）。首次请手动跑一次验证。

=====

【任务】每天把 Notion「越境ノート」的新文章同步到我的网站（日文原文 + 英文 + 繁体中文），并自动提交到 GitHub 触发部署。

【背景】
- Notion 母页面 ID：a99c7d46-9de7-82c8-8def-01ffaca1919a。Claude 每天（日本时间约 06:55）在它下面新建一个子页面，标题格式「YYYY-MM-DD｜題名」（日期是日本时间），正文是当天一篇约 3000 字的日文随笔。
- 网站：Next.js 14，GitHub 仓库 Prophet-Samuel-Yuan/MySite，分支 main。每次 push 到 main，Cloudflare Pages 自动部署（约 2 分钟）。网址 https://samuelsojourn.com/notes
- 文章放在仓库 content/notes/ 目录，每篇 3 个文件：<date>.ja.md（日文原文）、<date>.en.md（英文）、<date>.zh.md（繁体中文）。date = Notion 标题里的日期（如 2026-12-23）。已有 2026-12-15 〜 2026-12-22 共 8 篇可作参考。

【凭据/连接】优先使用我已经连接好的 Notion 集成和 GitHub 集成（通过它们读取 Notion、写入 GitHub）。如果某个集成不可用，再用我提供的密钥：Notion：NOTION_TOKEN（Notion 内部集成，母页面已共享给它）；GitHub：GITHUB_TOKEN（对 Prophet-Samuel-Yuan/MySite 有 Contents 读写权限）。不要在回复中显示任何密钥。

【首次运行先做写入测试】在仓库 Prophet-Samuel-Yuan/MySite 的 main 分支创建文件 docs/grok-write-test.txt（内容为一行 "ok"）。成功后再删除它。如果创建失败，立刻停止并在回复里明确写出失败原因（权限不足 / 工具只读 / 没有 GitHub 写入工具），不要继续后续步骤。

【每日流程】
1. 列出子页面：
   GET https://api.notion.com/v1/blocks/a99c7d46-9de7-82c8-8def-01ffaca1919a/children?page_size=100
   Header：Authorization: Bearer $NOTION_TOKEN ／ Notion-API-Version: 2022-06-28
   只取 type == "child_page" 的块，记下 title 和 id。只处理标题日期在最近 14 天内的子页面。

2. 判断哪些需要同步（逐个）：
   GET https://api.github.com/repos/Prophet-Samuel-Yuan/MySite/contents/content/notes/<date>.ja.md?ref=main
   （Header：Authorization: Bearer $GITHUB_TOKEN）
   - 返回 404 → 新文章，需要同步
   - 返回 200 → base64 解码 content，读取 frontmatter 里的 notion_edited；再 GET https://api.notion.com/v1/pages/<子页面id> 取 last_edited_time，如果比 notion_edited 新 → 需要同步（已修改），并记下返回的 sha
   - 其余情况跳过

3. 对需要同步的子页面读取正文：
   GET https://api.notion.com/v1/blocks/<子页面id>/children?page_size=100（has_more=true 时带 start_cursor 继续取）
   对每个 has_children == true 的块（通常是 toggle「迷ったときのヒント」和 table），再 GET https://api.notion.com/v1/blocks/<块id>/children?page_size=100 取子块。

4. 按【Markdown 转换规则】把块转成 Markdown，得到 <date>.ja.md。
5. 按【翻译规则】生成 <date>.en.md 和 <date>.zh.md。
6. 写入 GitHub（3 个文件逐个提交）：
   PUT https://api.github.com/repos/Prophet-Samuel-Yuan/MySite/contents/content/notes/<文件名>
   Body：{"message":"Notion sync: <date> (<ja|en|zh>)","content":"<文件整体内容的 base64>","branch":"main"}
   如果是更新已有文件，body 必须再加 "sha":"<第 2 步 GET 返回的 sha>"。
7. 等 2 分钟后验证：
   curl -s -H 'Cookie: locale=en' https://samuelsojourn.com/notes/<date>  → <h1> 应为英文标题，<article lang="en">
   curl -s -H 'Cookie: locale=zh' https://samuelsojourn.com/notes/<date>  → <article lang="zh-Hant">
8. 如果没有任何需要同步的页面：不做任何提交，只回复「今天没有新内容」。

【Markdown 转换规则】
文件开头 frontmatter（三个语言文件除 title 外必须完全一致）：
---
title: <去掉「YYYY-MM-DD｜」前缀后的題名>
date: <YYYY-MM-DD>
notion_id: <子页面 id>
notion_edited: <该页面所有块 last_edited_time 的最大值，如 2026-12-22T21:55:00.000Z>
---
（空一行后开始正文）

块类型映射：
- paragraph → 段落，段落之间空一行
- heading_2 → "## 标题"；heading_3 → "### 标题"
- bulleted_list_item → "- 内容"；numbered_list_item → "1. 内容"（每一项都写 1.，渲染器自动编号）
- quote → "> 内容"
- 富文本：annotations.bold → **x**；italic → *x*；code → `x`；strikethrough → ~~x~~；有 href 的写成 [文字](url)
- toggle →
  <details>
  <summary>toggle 的标题</summary>

  （子块按同样规则转换后的内容）

  </details>
- table → GFM 表格：第一个 table_row 作表头，第二行写 |---|---|…（列数一致），其余为数据行；单元格内加粗保留；空单元格写一个空格
- equation → 用 ``` 包起来的代码块，内容把 LaTeX 改成可读形式：\frac{a}{b} → (a) / (b)，去掉反斜杠，下标写成 _1（例：T_c = (e_1 T_1 + e_2 T_2) / (e_1 + e_2)）
- 「## 返信」这个二级标题及其下方内容整段删除（Claude 专用，网站不放）；「## 出典」保留
- 正文如果以单独一行日期（如「2026-12-23」）开头，删掉这一行（网站会单独显示日期）
- 不添加任何原文没有的内容、译者注或总结

【翻译规则】（en = 英文，zh = 台湾繁体中文）
- frontmatter 只翻译 title；date / notion_id / notion_edited 原样复制
- Markdown 结构一一对应：标题层级、列表项数量、粗体、链接（URL 不改，链接文字翻译）、表格（数字不改）、<details><summary>（summary 和内部文字翻译）、代码块里的公式原样不动
- 语气：安静、诚实、不营销。英文自然朴素、用第二人称 you；中文用台湾用语（資訊、行程、旅客、體驗）
- 固定术语：
  今日の問い → Today's questions ／ 今天的問題
  確かめる／使う／越える → Check / Apply / Go beyond ／ 確認／運用／超越
  今日の小さな行動 → One small action today ／ 今天的一個小行動
  出典 → Sources ／ 出處
  迷ったときのヒント → A hint, if you're stuck ／ 卡住時的提示
- 标题示例：「冷たさは、温度ではない」→ Cold is not a temperature ／ 冷，不是溫度；「予言は、自分を当てにいく」→ A prophecy counts on itself ／ 預言，指望自己成真

【回复格式】（简短，中文）
- 同步了：<date>（ja/en/zh），或「今天没有新内容」
- 提交：各文件的 commit sha
- 验证：线上 en / zh 的 <h1>
- 问题：如有则写明

=====
