import Link from "next/link";

// Cloudflare Pages（@cloudflare/next-on-pages）では、not-found ルートも Edge Runtime の宣言が必要。
// ルートレイアウトが言語（Cookie）を読むため、この 404 ページを明示的に用意している。
export const runtime = "edge";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-start justify-center gap-3 px-8">
      <p className="text-[13px] text-gray-400">404</p>
      <h1 className="text-[20px] font-semibold text-gray-900">ページが見つかりません</h1>
      <p className="text-[14px] text-gray-500">Page not found ／ 找不到頁面</p>
      <Link
        href="/notes"
        className="mt-2 text-[14px] text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900"
      >
        ← 越境ノート｜Samuel
      </Link>
    </div>
  );
}
