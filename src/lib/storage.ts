import type { AnalysisResult } from "@/types";

const LANG_KEY = "docguard.lang.v1";
const HISTORY_KEY = "docguard.history.v1";
// Keys written by older paywalled versions — wiped on startup.
const LEGACY_KEYS = ["docguard.entitlement.v1", "docguard.lastAnalysis.v1"];

export function loadLang(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(LANG_KEY);
}

export function saveLang(lang: string) {
  window.localStorage.setItem(LANG_KEY, lang);
}

/** Remove unlock/payment keys persisted by older versions — full access always. */
export function clearLegacyKeys() {
  LEGACY_KEYS.forEach((k) => window.localStorage.removeItem(k));
}

const MAX_HISTORY = 10;
const MAX_STORED_TEXT = 4000;

export function loadHistory(): AnalysisResult[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? (JSON.parse(raw) as AnalysisResult[]) : [];
    return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY) : [];
  } catch {
    return [];
  }
}

export function addToHistory(result: AnalysisResult) {
  const entry: AnalysisResult = {
    ...result,
    text: result.text.slice(0, MAX_STORED_TEXT),
  };
  const next = [entry, ...loadHistory().filter((h) => h.id !== entry.id)].slice(
    0,
    MAX_HISTORY
  );
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  return next;
}

export function clearHistory() {
  window.localStorage.removeItem(HISTORY_KEY);
}
