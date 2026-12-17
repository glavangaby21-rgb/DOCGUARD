import type { Lang, RiskFinding, RiskLevel } from "@/types";
import { DICTS } from "./i18n";

interface Rule {
  id: string;
  level: RiskLevel;
  patterns: RegExp[];
}

const RULES: Rule[] = [
  {
    id: "unlimited_liability",
    level: "critical",
    patterns: [/unlimited liability/i, /sole discretion/i, /without limitation/i],
  },
  {
    id: "auto_renewal",
    level: "high",
    patterns: [/automatically renew/i, /auto-renew/i, /successive one-year terms/i],
  },
  {
    id: "termination",
    level: "high",
    patterns: [/terminate this agreement at any time/i, /for any reason or no reason/i, /without cause/i],
  },
  {
    id: "penalties",
    level: "medium",
    patterns: [/late fee/i, /penalty/i, /liquidated damages/i, /interest at/i],
  },
  {
    id: "ip_assignment",
    level: "high",
    patterns: [/sole and exclusive property/i, /hereby assigns all right/i, /all work product/i, /intellectual property/i],
  },
  {
    id: "non_compete",
    level: "high",
    patterns: [/non-compete/i, /non-solicit/i, /competes with/i, /shall not.*provide services/i],
  },
  {
    id: "arbitration",
    level: "medium",
    patterns: [/binding arbitration/i, /waives any right to a jury/i, /waiver of jury/i],
  },
  {
    id: "governing_law",
    level: "low",
    patterns: [/governing law/i, /governed by the laws/i, /exclusive jurisdiction/i],
  },
  {
    id: "payment_terms",
    level: "medium",
    patterns: [/within ninety \(90\) days/i, /increase fees at any time/i, /may change.*price/i, /suspend work/i],
  },
  {
    id: "confidentiality",
    level: "medium",
    patterns: [/survive.*indefinitely/i, /perpetual/i, /without limitation/i, /survive termination/i],
  },
  {
    id: "indemnification",
    level: "high",
    patterns: [/indemnify, defend and hold harmless/i, /indemnification/i, /hold harmless/i],
  },
];

const LEVEL_ORDER: Record<RiskLevel, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

function extractQuote(text: string, pattern: RegExp): string {
  const m = text.match(pattern);
  if (!m || m.index === undefined) return text.slice(0, 160);
  const start = Math.max(0, m.index - 60);
  const end = Math.min(text.length, m.index + m[0].length + 60);
  let quote = text.slice(start, end).replace(/\s+/g, " ").trim();
  if (start > 0) quote = "…" + quote;
  if (end < text.length) quote = quote + "…";
  return quote;
}

export function analyzeDocument(text: string): {
  findings: RiskFinding[];
  score: number;
} {
  const findings: RiskFinding[] = [];
  const seen = new Set<string>();

  for (const rule of RULES) {
    for (const pattern of rule.patterns) {
      if (pattern.test(text)) {
        if (!seen.has(rule.id)) {
          seen.add(rule.id);
          findings.push({
            id: `${rule.id}-${findings.length}`,
            ruleId: rule.id,
            level: rule.level,
            quote: extractQuote(text, pattern),
          });
        }
        break;
      }
    }
  }

  findings.sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);

  const penalty: Record<RiskLevel, number> = {
    critical: 25,
    high: 15,
    medium: 8,
    low: 4,
  };
  const score = Math.min(
    100,
    findings.reduce((s, f) => s + penalty[f.level], 0)
  );

  return { findings, score };
}

export function ruleText(lang: Lang, ruleId: string, part: "title" | "why" | "ask") {
  return DICTS[lang][`rule_${ruleId}_${part}`] ?? DICTS.en[`rule_${ruleId}_${part}`] ?? "";
}
