import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllNotes, getNoteBySlug, formatDate } from "@/lib/notes";
import { siteConfig } from "@/config/site";

export const runtime = "edge";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllNotes().map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const note = getNoteBySlug(params.slug);
  if (!note) return {};
  const title = `${note.title}｜${siteConfig.title}`;
  const description = note.excerpt;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: note.date,
      url: `${siteConfig.url}/notes/${note.slug}`,
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default function NotePage({ params }: { params: { slug: string } }) {
  const note = getNoteBySlug(params.slug);
  if (!note) notFound();

  return (
    <article>
      <Link
        href="/notes"
        className="text-[13px] text-zinc-500 transition-colors hover:text-zinc-900"
      >
        ← Back
      </Link>

      <header className="mb-8 mt-6">
        <h1 className="text-[22px] font-semibold leading-snug text-zinc-900 sm:text-2xl">
          {note.title}
        </h1>
        <time dateTime={note.date} className="mt-2 block text-[13px] text-zinc-500">
          {formatDate(note.date)}
        </time>
      </header>

      {/* 本文はビルド時に Markdown → HTML 変換済み（content/notes/*.md は自分で書いたものだけ） */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: note.html }} />

      <footer className="mt-14 border-t border-zinc-200 pt-6 text-[14px] text-zinc-600">
        <p>
          X:{" "}
          <a
            href={siteConfig.x}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-900 underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-zinc-900"
          >
            {siteConfig.xHandle}
          </a>
          <span className="ml-1 text-zinc-500">（DMまで / DM welcome）</span>
        </p>
      </footer>
    </article>
  );
}
