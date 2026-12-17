"use client";

import { useEffect, useState } from "react";
import type { AnalysisResult } from "@/types";
import { useLang } from "@/lib/useLang";

type Tab = "terms" | "privacy" | "recent";

interface Props {
  open: boolean;
  onClose: () => void;
  history: AnalysisResult[];
  onSelectCheck: (r: AnalysisResult) => void;
  onClearHistory: () => void;
}

export function SideDrawer({
  open,
  onClose,
  history,
  onSelectCheck,
  onClearHistory,
}: Props) {
  const { t } = useLang();
  const [tab, setTab] = useState<Tab>("terms");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const tabs: { id: Tab; label: string }[] = [
    { id: "terms", label: t("tabTerms") },
    { id: "privacy", label: t("tabPrivacy") },
    { id: "recent", label: t("tabRecent") },
  ];

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
        aria-hidden
      />
      <aside className="absolute left-0 top-0 flex h-full w-full max-w-sm flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <span className="text-sm font-bold text-slate-900">DocGuard</span>
          <button
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label={t("close")}
          >
            ✕
          </button>
        </div>

        <div className="flex border-b border-slate-200">
          {tabs.map((tb) => (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id)}
              className={`flex-1 px-2 py-2.5 text-xs font-semibold transition ${
                tab === tb.id
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {tb.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {tab === "terms" && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {t("termsBody")}
            </p>
          )}
          {tab === "privacy" && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {t("privacyBody")}
            </p>
          )}
          {tab === "recent" && (
            <div>
              {history.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">
                  {t("recentEmpty")}
                </p>
              ) : (
                <>
                  <ul className="space-y-2">
                    {history.map((h) => (
                      <li key={h.id}>
                        <button
                          onClick={() => {
                            onSelectCheck(h);
                            onClose();
                          }}
                          className="w-full rounded-lg border border-slate-200 p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40"
                        >
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-700">
                              {h.score}/100 · {h.findings.length}{" "}
                              {t("findingsCount")}
                            </span>
                            <span className="text-slate-400">
                              {new Date(h.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="line-clamp-2 text-xs text-slate-500">
                            {h.text.slice(0, 140)}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={onClearHistory}
                    className="mt-4 w-full rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                  >
                    {t("clearHistory")}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
