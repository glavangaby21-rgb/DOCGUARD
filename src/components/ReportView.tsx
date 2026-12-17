"use client";

import type { AnalysisResult, RiskFinding, RiskLevel } from "@/types";
import { useLang } from "@/lib/useLang";
import { ruleText } from "@/lib/analyzer";

const LEVEL_STYLE: Record<RiskLevel, string> = {
  critical: "bg-red-100 text-red-700 border-red-200",
  high: "bg-orange-100 text-orange-700 border-orange-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  low: "bg-sky-100 text-sky-700 border-sky-200",
};

const LEVEL_LABEL: Record<RiskLevel, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

function FindingCard({ f }: { f: RiskFinding }) {
  const { lang, t } = useLang();
  const title = f.custom?.title ?? ruleText(lang, f.ruleId, "title");
  const why = f.custom?.why ?? ruleText(lang, f.ruleId, "why");
  const ask = f.custom?.ask ?? ruleText(lang, f.ruleId, "ask");
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center gap-2">
        <span
          className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${LEVEL_STYLE[f.level]}`}
        >
          {LEVEL_LABEL[f.level]}
        </span>
        <span className="text-sm font-semibold text-slate-900">{title}</span>
      </div>
      <div className="mb-3">
        <p className="mb-0.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
          {t("quoteLabel")}
        </p>
        <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm italic text-slate-700">
          “{f.quote}”
        </p>
      </div>
      <div className="mb-3">
        <p className="mb-0.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
          {t("explainLabel")}
        </p>
        <p className="text-sm text-slate-600">{why}</p>
      </div>
      <div>
        <p className="mb-0.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
          {t("askLabel")}
        </p>
        <p className="text-sm font-medium text-indigo-700">{ask}</p>
      </div>
    </div>
  );
}

export function ReportView({ result }: { result: AnalysisResult }) {
  const { t } = useLang();

  return (
    <section className="mx-auto w-full max-w-4xl px-4 pb-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{t("resultTitle")}</h2>
            <p className="text-sm text-slate-500">
              {new Date(result.createdAt).toLocaleString()} · {result.findings.length}{" "}
              {t("findingsCount")}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">{t("resultScore")}</p>
            <p className="text-2xl font-bold text-slate-900">{result.score}/100</p>
          </div>
        </div>

        {result.findings.length === 0 ? (
          <p className="py-6 text-center text-slate-500">{t("noFindings")}</p>
        ) : (
          <div className="space-y-4">
            {result.findings.map((f) => (
              <FindingCard key={f.id} f={f} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
