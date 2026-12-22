import { buildAll } from "./scripts/build-notes.mjs";

// 記事（content/notes/*.md）とつぶやき（content/tsubuyaki/*.md）を読み込んで
// content/*.generated.json を生成する。
// この設定ファイルは next build / next dev の起動時に必ず読み込まれるので、
// どこからビルドしても（Cloudflare Pages でも）コンテンツが最新の状態になる。
buildAll();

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
        source: "/:path((?!notes|tsubuyaki|api|_next|static|public|favicon\\.ico|sitemap\\.xml|robots\\.txt).*)",
        destination: "/notes/:path",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
