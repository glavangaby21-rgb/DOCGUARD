import { NextResponse } from "next/server";

const MAX_DOC_CHARS = 15000;

const PROMPT = `You are a contract and document risk analyst. Analyze the document below and respond with STRICT JSON only (no markdown, no commentary) in this exact shape:
{"score": <integer 0-100, higher = riskier>, "findings": [{"level": "low|medium|high|critical", "quote": "<exact fragment from the document>", "title": "<short finding title>", "why": "<why it matters>", "ask": "<what to clarify with the other party>"}]}
Return at most 8 findings, sorted by severity. If the document is benign, return fewer findings and a low score.

DOCUMENT:
`;

export async function POST(req: Request) {
  let text = "";
  try {
    const body = (await req.json()) as { text?: unknown };
    if (typeof body.text === "string") text = body.text;
  } catch {
    // ignore malformed body
  }

  if (!text.trim()) {
    return NextResponse.json({ mode: "local" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ mode: "local" });
  }

  try {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: PROMPT + text.slice(0, MAX_DOC_CHARS) }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json({ mode: "local" });
    }

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) {
      return NextResponse.json({ mode: "local" });
    }

    const parsed = JSON.parse(raw) as {
      score?: unknown;
      findings?: unknown;
    };
    const findings = Array.isArray(parsed.findings) ? parsed.findings : [];
    const score = typeof parsed.score === "number" ? parsed.score : 0;

    return NextResponse.json({ mode: "gemini", score, findings });
  } catch {
    return NextResponse.json({ mode: "local" });
  }
}
