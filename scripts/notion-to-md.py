#!/usr/bin/env python3
"""Notion のブロック JSON から Markdown 記事（.ja.md）を生成する。

入力 JSON 形式:
{
  "pages": [
    {
      "id": "ページID",
      "title": "2026-12-15｜題名",        # 「YYYY-MM-DD｜題名」形式を想定
      "blocks": [ ...Notion block... ],
      "children": { "<block_id>": [ ...子ブロック（toggle / table の中身）... ] },
      "last_edited": "2026-12-15T09:22:00.000Z"
    }
  ]
}

出力: content/notes/<date>.ja.md（frontmatter に title / date / notion_id / notion_edited）

変換規則:
- heading_1/2/3 → # / ## / ###
- paragraph / bulleted_list_item / numbered_list_item / to_do / quote / callout / code / divider
- toggle → <details><summary>見出し</summary>本文</details>（生 HTML。marked はそのまま通す）
- table + table_row → GFM の Markdown 表（1 行目をヘッダー、bold は保持）
- equation → 読みやすい形にした式をコードブロックで表示
- 「## 返信」セクション（Claude の artifact 専用の案内）はサイト版では落とす
"""
import json
import re
import sys
from pathlib import Path

DROP_SECTIONS = {"返信"}


def rt_md(rt):
    out = []
    for t in rt or []:
        s = t.get("plain_text")
        if s is None:
            s = (t.get("text") or {}).get("content", "")
        if not s:
            continue
        a = t.get("annotations") or {}
        href = t.get("href")
        if a.get("code"):
            s = f"`{s}`"
        if a.get("bold"):
            s = f"**{s}**"
        if a.get("italic"):
            s = f"*{s}*"
        if a.get("strikethrough"):
            s = f"~~{s}~~"
        if href:
            s = f"[{s}]({href})"
        out.append(s)
    return "".join(out)


def readable_equation(expr):
    s = expr.strip()
    s = re.sub(r"\\frac\{([^{}]+)\}\{([^{}]+)\}", r"(\1) / (\2)", s)
    s = s.replace("\\", "")
    s = re.sub(r"_\{?([0-9a-zA-Z])\}?", lambda m: "_" + m.group(1), s)
    return s


def table_md(children):
    rows = []
    for b in children:
        if b.get("type") != "table_row":
            continue
        cells = []
        for cell in (b.get("table_row") or {}).get("cells", []):
            cells.append(rt_md(cell).replace("|", "\\|") or " ")
        rows.append(cells)
    if not rows:
        return ""
    width = max(len(r) for r in rows)
    rows = [r + [" "] * (width - len(r)) for r in rows]
    header, *body = rows
    lines = ["| " + " | ".join(header) + " |", "|" + "---|" * width]
    for r in body:
        lines.append("| " + " | ".join(r) + " |")
    return "\n".join(lines)


def blocks_to_md(blocks, children):
    lines = []
    skipping = False
    for b in blocks:
        t = b.get("type")
        x = b.get(t) or {}
        text = rt_md(x.get("rich_text"))
        if t in ("heading_1", "heading_2", "heading_3") and text.strip() in DROP_SECTIONS:
            skipping = True
            continue
        if skipping:
            if t in ("heading_1", "heading_2", "heading_3"):
                skipping = False
            else:
                continue
        if t == "paragraph":
            lines.append(text)
        elif t == "heading_1":
            lines.append(f"# {text}")
        elif t == "heading_2":
            lines.append(f"## {text}")
        elif t == "heading_3":
            lines.append(f"### {text}")
        elif t == "bulleted_list_item":
            lines.append(f"- {text}")
        elif t == "numbered_list_item":
            lines.append(f"1. {text}")
        elif t == "to_do":
            lines.append(f"- [x] {text}" if x.get("checked") else f"- [ ] {text}")
        elif t in ("quote", "callout"):
            lines.append(f"> {text}")
        elif t == "code":
            lines.append("```" + (x.get("language") or "") + "\n" + rt_md(x.get("rich_text")) + "\n```")
        elif t == "divider":
            lines.append("---")
        elif t == "toggle":
            inner = blocks_to_md(children.get(b["id"], []), children)
            lines.append(f"<details>\n<summary>{text}</summary>\n\n{inner}\n\n</details>")
        elif t == "table":
            lines.append(table_md(children.get(b["id"], [])))
        elif t == "equation":
            lines.append("```\n" + readable_equation(x.get("expression", "")) + "\n```")
        elif t == "image":
            f = x.get("file") or x.get("external") or {}
            lines.append(f"![image]({f.get('url', '')})")
        elif t == "bookmark":
            lines.append(f"[{text or x.get('url', '')}]({x.get('url', '')})")
        else:
            lines.append(f"<!-- unsupported block: {t} -->")
    return "\n\n".join(l for l in lines if l)


def main(input_json, out_dir):
    data = json.loads(Path(input_json).read_text(encoding="utf-8"))
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    for page in data["pages"]:
        title = page["title"].strip()
        m = re.match(r"^(\d{4}-\d{2}-\d{2})[｜|]\s*(.+)$", title)
        if m:
            date, subject = m.group(1), m.group(2).strip()
        else:
            date, subject = page.get("date", ""), title
        md = blocks_to_md(page.get("blocks", []), page.get("children", {}))
        # Notion の本文は「2026-12-15」だけの行で始まることがある。frontmatter の date と重複するので落とす
        md = re.sub(r"^\s*\d{4}-\d{2}-\d{2}\s*\n+", "", md)
        fm = (
            "---\n"
            f"title: {subject}\n"
            f"date: {date}\n"
            f"notion_id: {page['id']}\n"
            f"notion_edited: {page.get('last_edited', '')}\n"
            "---\n\n"
        )
        (out / f"{date}.ja.md").write_text(fm + md + "\n", encoding="utf-8")
        print(f"wrote {date}.ja.md  ({len(md)} chars)  {subject}")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("usage: notion-to-md.py <input.json> <content/notes>")
        sys.exit(1)
    main(sys.argv[1], sys.argv[2])
