import Link from "next/link";
import { getAllNotes, formatDate } from "@/lib/notes";
import { siteConfig } from "@/config/site";

export const runtime = "edge";

// トップに置く自己紹介。日本語が主で、その下に英語と繁體中文网を小さく添える（記事本文は翻訳しない）
const intro = {
  ja: [
    "42歳、父親",
    "旅行業界で働くクリスチャン",
    "プログラミング経験ゼロ。AIだけで自分のサイトも業務フローも作りました",
    "神の国のために心を燃やしている方、旅×AIに関心のある方とつながりたいです",
  ],
  en: [
    "42, father",
    "A Christian working in the travel industry",
    "Zero programming experience. I built this site and my business workflows with AI alone",
    "I'd love to connect with people whose hearts burn for the kingdom of God, and anyone interested in travel × AI",
  ],
  zh: [
    "42歲，父親",
    "在旅遊業工作的基督徒",
    "零程式基礎，只靠 AI 做出了自己的網站和業務流程",
    "想認識為神的國火熱的人，以及對旅遊×AI 有興趣的朋友",
  ],
};

function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line) => (
        <span key={line} className="block">
          {line}
        </span>
      ))}
    </>
  );
}

export default function NotesPage() {
  const notes = getAllNotes();

  return (
    <div className="space-y-14">
      {/* 自己紹介（日 → 英 → 繁中） */}
      <section id="about" className="scroll-mt-20">
        <h1 lang="ja" className="text-[17px] font-medium leading-[1.95] text-zinc-900 sm:text-lg">
          <Lines lines={intro.ja} />
        </h1>
        <p lang="en" className="mt-5 text-[14px] leading-relaxed text-zinc-500">
          <Lines lines={intro.en} />
        </p>
        <p lang="zh-Hant" className="mt-4 text-[14px] leading-relaxed text-zinc-500">
          <Lines lines={intro.zh} />
        </p>
      </section>

      {/* 越境ノート 一覧（新しい順） */}
      <section id="notes" className="scroll-mt-20">
        <h2 className="text-sm font-semibold tracking-wider text-zinc-500">越境ノート</h2>

        {notes.length === 0 ? (
          <div className="mt-4">
            <p lang="ja" className="text-[15px] text-zinc-500">
              まだノートはありません。
            </p>
            <p lang="en" className="mt-1 text-[13px] text-zinc-400">
              No notes yet.
            </p>
            <p lang="zh-Hant" className="mt-1 text-[13px] text-zinc-400">
              尚無筆記。
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {notes.map((note) => {
              return (
                <li key={note.slug}>
                  <Link
                    href={`/notes/${note.slug}`}
                    className="block rounded-lg border border-zinc-200 bg-white px-4 py-3.5 transition-colors hover:border-zinc-300 hover:bg-zinc-50"
                  >
                    <div className="text-[17px] font-medium leading-snug text-zinc-900">
                      {note.title}
                    </div>
                    <time
                      dateTime={note.date}
                      className="mt-1 block text-[13px] text-zinc-500"
                    >
                      {formatDate(note.date)}
                    </time>
                    {note.excerpt && (
                      <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-zinc-500">
                        {note.excerpt}
                      </p>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* X と連絡先 */}
      <footer id="contact" className="scroll-mt-20 border-t border-zinc-200 pt-6 text-[15px] leading-relaxed text-zinc-600">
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
    </div>
  );
}
