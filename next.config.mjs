import { buildNotes } from "./scripts/build-notes.mjs";

// 記事（content/notes/*.md）を読み込んで content/notes.generated.json を生成する。
// この設定ファイルは next build / next dev の起動時に必ず読み込まれるので、
// どこからビルドしても（Cloudflare Pages でも）記事が最新の状態になる。
buildNotes();

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // lint の警告で公開が止まらないようにする（型エラーは引き続きビルドを止める）
    ignoreDuringBuilds: true,
  },
  async redirects() {
    return [
      {
        source: "/",
        destination: "/notes",
        permanent: false,
      },
      {
        source: "/:path((?!notes|api|_next|static|public|favicon\\.ico|sitemap\\.xml|robots\\.txt).*)",
        destination: "/notes/:path",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
