import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // 読みやすい日本語フォントの優先順（環境に合わせて自動選択）
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Hiragino Sans",
          "Hiragino Kaku Gothic ProN",
          "Noto Sans JP",
          "Noto Sans CJK JP",
          "Yu Gothic",
          "Meiryo",
          "Segoe UI",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      // 記事本文（.prose）のタイポグラフィ：本文16px・行間1.9・白基調
      typography: {
        DEFAULT: {
          css: {
            maxWidth: "none",
            fontSize: "16px",
            lineHeight: "1.9",
            "--tw-prose-body": "#27272a",
            "--tw-prose-headings": "#18181b",
            "--tw-prose-links": "#18181b",
            "--tw-prose-bold": "#18181b",
            "--tw-prose-quotes": "#52525b",
            "--tw-prose-quote-borders": "#d4d4d8",
            "--tw-prose-code": "#18181b",
            "--tw-prose-pre-code": "#27272a",
            "--tw-prose-pre-bg": "#fafafa",
            "--tw-prose-hr": "#e4e4e7",
            "--tw-prose-captions": "#71717a",
            "--tw-prose-counters": "#71717a",
            "--tw-prose-bullets": "#a1a1aa",
            a: {
              textDecorationLine: "underline",
              textDecorationColor: "#a1a1aa",
              textUnderlineOffset: "3px",
              fontWeight: "inherit",
            },
            "a:hover": { textDecorationColor: "#18181b" },
            h1: { fontSize: "1.6em", lineHeight: 1.4, marginTop: "2em", marginBottom: "0.8em" },
            h2: { fontSize: "1.35em", lineHeight: 1.4, marginTop: "2em", marginBottom: "0.7em" },
            h3: { fontSize: "1.15em", lineHeight: 1.4, marginTop: "1.6em", marginBottom: "0.6em" },
            p: { marginTop: "1.1em", marginBottom: "1.1em" },
            li: { marginTop: "0.3em", marginBottom: "0.3em" },
            blockquote: { fontStyle: "normal" },
            code: {
              fontSize: "0.88em",
              fontWeight: "500",
              backgroundColor: "#f4f4f5",
              padding: "0.15em 0.4em",
              borderRadius: "0.25rem",
            },
            "code::before": { content: '""' },
            "code::after": { content: '""' },
            pre: {
              fontSize: "0.85em",
              lineHeight: 1.7,
              borderRadius: "0.5rem",
              border: "1px solid #e4e4e7",
            },
            "pre code": { backgroundColor: "transparent", padding: "0", fontWeight: "400" },
            hr: { marginTop: "2.5em", marginBottom: "2.5em" },
            img: { borderRadius: "0.5rem", marginTop: "1.5em", marginBottom: "1.5em" },
          },
        },
      },
    },
  },
  plugins: [typography],
} satisfies Config;

export default config;
