// サイトの表示言語（JA / EN / 中文）。
// 記事本文は日本語のまま。ナビ・自己紹介・日付など「骨格」だけを切り替える。
// 選択は Cookie `locale` に保存され、サーバー側で言語ごとに描画される（切替時にちらつかない）。
export type Locale = "ja" | "en" | "zh";

export const LOCALE_COOKIE = "locale";

export const locales: { code: Locale; label: string; lang: string }[] = [
  { code: "ja", label: "JA", lang: "ja" },
  { code: "en", label: "EN", lang: "en" },
  { code: "zh", label: "中文", lang: "zh-Hant" },
];

export function getLocale(code: string | undefined): Locale {
  return code === "en" || code === "zh" ? code : "ja";
}

const messages = {
  ja: {
    notes: "ノート",
    about: "自己紹介",
    pinned: "ピン留め",
    tsubuyaki: "つぶやき",
    tsubuyakiEmpty: "まだありません。",
    empty: "まだノートはありません。",
    back: "← ノート一覧へ戻る",
    dm: "（DMまで）",
    description:
      "旅行業界で働く父親・クリスチャンが、旅・AI・信仰について実体験から書くノート",
    intro: [
      "42歳、父親",
      "旅行業界で働くクリスチャン",
      "プログラミング経験ゼロ。AIだけで自分のサイトも業務フローも作りました",
      "神の国のために心を燃やしている方、旅×AIに関心のある方とつながりたいです",
    ],
  },
  en: {
    notes: "Notes",
    about: "About",
    pinned: "Pinned",
    tsubuyaki: "Fleeting thoughts",
    tsubuyakiEmpty: "Nothing yet.",
    empty: "No notes yet.",
    back: "← All notes",
    dm: "(DMs welcome)",
    description:
      "Notes from a father and Christian working in the travel industry, writing from experience about travel, AI, and faith.",
    intro: [
      "42, father",
      "A Christian working in the travel industry",
      "Zero programming experience. I built this site and my business workflows with AI alone",
      "I'd love to connect with people whose hearts burn for the kingdom of God, and anyone interested in travel × AI",
    ],
  },
  zh: {
    notes: "筆記",
    about: "關於我",
    pinned: "置頂",
    tsubuyaki: "隨想",
    tsubuyakiEmpty: "還沒有隨想。",
    empty: "尚無筆記。",
    back: "← 返回所有筆記",
    dm: "（歡迎私訊）",
    description: "一位在旅遊業工作的父親・基督徒，從親身經歷寫下旅遊、AI 與信仰的筆記。",
    intro: [
      "42歲，父親",
      "在旅遊業工作的基督徒",
      "零程式基礎，只靠 AI 做出了自己的網站和業務流程",
      "想認識為神的國火熱的人，以及對旅遊×AI 有興趣的朋友",
    ],
  },
};

export type Messages = (typeof messages)[Locale];

export function getMessages(locale: Locale): Messages {
  return messages[locale];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_FULL = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// "2026-12" → ja/zh: 2026年12月 ／ en: December 2026（サイドバーの月別見出し）
export function formatMonth(month: string, locale: Locale): string {
  const [y, m] = month.split("-").map(Number);
  if (locale === "en") return `${MONTHS_FULL[m - 1]} ${y}`;
  return `${y}年${m}月`;
}

// "2026-12-22" → ja/zh: 2026/12/22 ／ en: 12/22/2026（一覧の行に短く表示。Apple Notes 風）
export function formatDateShort(date: string, locale: Locale): string {
  const [y, m, d] = date.split("-").map(Number);
  const mm = String(m).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return locale === "en" ? `${mm}/${dd}/${y}` : `${y}/${mm}/${dd}`;
}

// "2026-12-21" → ja/zh: 2026年12月21日 ／ en: Dec 21, 2026
export function formatDate(date: string, locale: Locale): string {
  const [y, m, d] = date.split("-").map(Number);
  if (locale === "en") return `${MONTHS[m - 1]} ${d}, ${y}`;
  return `${y}年${m}月${d}日`;
}

// "2026-12-22 09:30" → ja/zh: 2026年12月22日 9:30 ／ en: Dec 22, 2026, 9:30 AM（時刻は日本時間）
export function formatDateTime(date: string, locale: Locale): string {
  const [day, time] = date.split(" ");
  const base = formatDate(day, locale);
  if (!time) return base;
  const [h, min] = time.split(":").map(Number);
  if (locale === "en") {
    const ampm = h < 12 ? "AM" : "PM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${base}, ${h12}:${String(min).padStart(2, "0")} ${ampm}`;
  }
  return `${base} ${h}:${String(min).padStart(2, "0")}`;
}
