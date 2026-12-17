export type Lang = "en" | "ru" | "es" | "ro" | "fr" | "de";

export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface RiskFinding {
  id: string;
  ruleId: string;
  level: RiskLevel;
  quote: string;
  /** Present for findings produced by the remote analyzer (e.g. Gemini). */
  custom?: { title: string; why: string; ask: string };
}

export interface AnalysisResult {
  id: string;
  text: string;
  createdAt: string;
  findings: RiskFinding[];
  score: number;
}
