"use client";

import { useRouter } from "next/navigation";
import { locales, LOCALE_COOKIE, type Locale } from "@/lib/i18n";

// 右上の言語切り替え（JA · EN · 中文）。選択は Cookie に保存し、サーバー側を再描画する。
export function LocaleSwitch({ current }: { current: Locale }) {
  const router = useRouter();

  const select = (code: Locale, lang: string) => {
    document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = lang;
    router.refresh();
  };

  return (
    <div className="flex items-center gap-1.5 text-[12px] leading-none">
      {locales.map((l, i) => (
        <span key={l.code} className="flex items-center gap-1.5">
          {i > 0 && <span className="text-gray-300">·</span>}
          <button
            type="button"
            onClick={() => select(l.code, l.lang)}
            aria-current={l.code === current ? "true" : undefined}
            className={
              l.code === current
                ? "font-semibold text-gray-900"
                : "text-gray-500 transition-colors hover:text-gray-900"
            }
          >
            {l.label}
          </button>
        </span>
      ))}
    </div>
  );
}
