"use client";

import { useEffect, useRef, useState } from "react";
import type {
  AnalysisResult,
  RiskFinding,
  RiskLevel,
} from "@/types";
import { SAMPLES } from "@/lib/samples";
import { analyzeDocument } from "@/lib/analyzer";
import {
  extractTextFromFile,
  UnsupportedFileError,
} from "@/lib/extract";
import {
  addToHistory,
  clearHistory,
  clearLegacyKeys,
  loadHistory,
} from "@/lib/storage";
import { useLang } from "@/lib/useLang";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ReportView } from "@/components/ReportView";
import { SideDrawer } from "@/components/SideDrawer";

const LEVELS: RiskLevel[] = ["critical", "high", "medium", "low"];

function makeId() {
  return `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

function nowIso() {
  return new Date().toISOString();
}

interface GeminiFinding {
  level?: string;
  quote?: string;
  title?: string;
  why?: string;
  ask?: string;
}

function toRiskLevel(v: unknown): RiskLevel {
  return LEVELS.includes(v as RiskLevel) ? (v as RiskLevel) : "medium";
}

function buildResult(
  text: string,
  findings: GeminiFinding[],
  score: number
): AnalysisResult {
  const mapped: RiskFinding[] = findings.slice(0, 12).map((f, i) => ({
    id: `g-${makeId()}-${i}`,
    ruleId: "custom",
    level: toRiskLevel(f.level),
    quote: (f.quote ?? "").slice(0, 300) || text.slice(0, 160),
    custom: {
      title: f.title ?? "Finding",
      why: f.why ?? "",
      ask: f.ask ?? "",
    },
  }));
  return {
    id: `a-${makeId()}`,
    text,
    createdAt: nowIso(),
    findings: mapped,
    score: Math.max(0, Math.min(100, Math.round(score || 0))),
  };
}

export default function HomePage() {
  const { t } = useLang();
  const [text, setText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [fileStatus, setFileStatus] = useState<
    "idle" | "reading" | "error" | "unsupported"
  >("idle");
  const [driveLink, setDriveLink] = useState("");
  const [driveNotice, setDriveNotice] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      // Drop unlock/payment keys saved by older versions — full access always.
      clearLegacyKeys();
      setHistory(loadHistory());
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  if (!loaded) return null;

  async function runAnalysis(value?: string) {
    const source = (value ?? text).trim();
    if (!source || analyzing) return;
    setAnalyzing(true);

    let next: AnalysisResult | null = null;
    try {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 10000);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: source }),
        signal: ctrl.signal,
      });
      window.clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as {
          mode?: string;
          findings?: GeminiFinding[];
          score?: number;
        };
        if (
          data.mode === "gemini" &&
          Array.isArray(data.findings) &&
          data.findings.length > 0
        ) {
          next = buildResult(source, data.findings, data.score ?? 0);
        }
      }
    } catch {
      // Fall through to local analysis.
    }

    if (!next) {
      const { findings, score } = analyzeDocument(source);
      next = {
        id: `a-${makeId()}`,
        text: source,
        createdAt: nowIso(),
        findings,
        score,
      };
    }

    setResult(next);
    setHistory(addToHistory(next));
    setAnalyzing(false);
  }

  async function handleFile(file: File) {
    setFileStatus("reading");
    setDriveNotice(false);
    try {
      const extracted = await extractTextFromFile(file);
      setText(extracted);
      setFileStatus("idle");
    } catch (e) {
      setFileStatus(e instanceof UnsupportedFileError ? "unsupported" : "error");
    }
  }

  function handleDriveImport() {
    const link = driveLink.trim();
    if (!link) return;
    const note = `[Google Drive import (demo)]: ${link}`;
    setText((prev) => (prev.trim() ? `${prev.trim()}\n\n${note}` : note));
    setDriveNotice(true);
    setDriveLink("");
  }

  function resetDemo() {
    clearLegacyKeys();
    clearHistory();
    setResult(null);
    setHistory([]);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-scene" aria-hidden />
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100"
              aria-label={t("menu")}
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2l8 3v6c0 5-3.5 9.5-8 11-4.5-1.5-8-6-8-11V5l8-3z" />
                <path d="M8.5 12l2.5 2.5 4.5-5" />
              </svg>
            </div>
            <span className="text-lg font-bold text-slate-900">DocGuard</span>
            <span className="hidden rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700 sm:inline">
              {t("personalMode")}
            </span>
          </div>
          <LanguageSwitcher />
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-4xl px-4 pt-12 pb-10 text-center">
          <p className="mb-3 inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
            {t("tagline")}
          </p>
          <h1 className="mb-3 text-4xl font-extrabold tracking-tight text-slate-900">
            {t("heroTitle")}
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-slate-600">{t("heroSub")}</p>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm">
            <label
              htmlFor="doc-text"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              {t("inputLabel")}
            </label>
            <textarea
              id="doc-text"
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("inputPlaceholder")}
              rows={10}
              className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 font-serif text-[15px] leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md,.markdown,.docx,text/plain,text/markdown,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                  e.target.value = "";
                }}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={fileStatus === "reading"}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-50"
              >
                {fileStatus === "reading" ? "…" : `📄 ${t("uploadLabel")}`}
              </button>
              <span className="text-xs text-slate-400">{t("uploadHint")}</span>
            </div>
            {fileStatus === "error" && (
              <p className="mt-2 text-xs font-medium text-red-600">{t("fileError")}</p>
            )}
            {fileStatus === "unsupported" && (
              <p className="mt-2 text-xs font-medium text-red-600">
                {t("fileUnsupported")}
              </p>
            )}

            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-2">
                <span className="text-sm">🗂️</span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {t("driveTitle")}
                  </p>
                  <p className="text-xs text-slate-500">{t("driveSub")}</p>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-600"
                >
                  {t("driveChoose")}
                </button>
                <input
                  value={driveLink}
                  onChange={(e) => {
                    setDriveLink(e.target.value);
                    setDriveNotice(false);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleDriveImport()}
                  placeholder={t("driveLinkPh")}
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none"
                />
                <button
                  onClick={handleDriveImport}
                  disabled={!driveLink.trim()}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {t("driveImport")}
                </button>
              </div>
              {driveNotice && (
                <p className="mt-2 text-xs font-medium text-emerald-600">
                  {t("driveImported")}
                </p>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">{t("samplesLabel")}</span>
              {SAMPLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setText(s.text);
                    runAnalysis(s.text);
                  }}
                  className="rounded-full border border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600"
                >
                  {t(s.labelKey)}
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={() => runAnalysis()}
                disabled={analyzing || !text.trim()}
                className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {analyzing ? t("analyzing") : t("analyze")}
              </button>
              <span className="text-xs text-slate-400">{t("demoNote")}</span>
            </div>
          </div>
        </section>

        {result && <ReportView result={result} />}

        <footer className="border-t border-slate-200 bg-white py-6">
          <div className="mx-auto max-w-6xl px-4 text-center text-xs text-slate-400">
            <p>{t("footer")}</p>
            <p className="mt-1">{t("disclaimer")}</p>
            <button
              onClick={resetDemo}
              className="mt-3 rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-500 transition hover:border-red-300 hover:text-red-500"
            >
              {t("resetDemo")}
            </button>
          </div>
        </footer>
      </main>

      <SideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        history={history}
        onSelectCheck={(r) => setResult(r)}
        onClearHistory={() => {
          clearHistory();
          setHistory([]);
        }}
      />
    </div>
  );
}
