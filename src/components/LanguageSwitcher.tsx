"use client";

import { LANGS } from "@/lib/i18n";
import { useLang, setLang } from "@/lib/useLang";

export function LanguageSwitcher() {
  const { lang, t } = useLang();
  return (
    <div className="flex items-center gap-2" aria-label={t("langLabel")}>
      <span className="hidden text-xs font-medium text-slate-500 sm:inline">
        {t("langLabel")}
      </span>
      <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
        {LANGS.map((l) => (
          <button
            key={l.id}
            onClick={() => setLang(l.id)}
            className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
              lang === l.id
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  );
}
