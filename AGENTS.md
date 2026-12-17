# DocGuard (personal portfolio tool)

Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind v4. Клиентское приложение для личного использования/портфолио: все данные в localStorage, без бэкенда и пейволла. Полный отчёт показывается сразу, без разблокировки.

## Commands
- `npm run dev` — dev server (http://localhost:3001, т.к. 3000 занят CryptoInvoices)
- `npm run build` — production build
- `npm run lint` — eslint
- npm в PowerShell вызывать как `npm.cmd` / `npx.cmd`.

## Структура
- `src/types/index.ts` — `Lang`, `RiskLevel`, `RiskFinding`, `AnalysisResult`
- `src/lib/i18n.ts` — словари EN/RU/ES/RO/FR/DE (UI, drawer, terms/privacy, тексты правил)
- `src/lib/useLang.ts` — хук языка на `useSyncExternalStore` + localStorage
- `src/lib/analyzer.ts` — локальные regex-эвристики → `RiskFinding` + risk score 0–100
- `src/lib/extract.ts` — клиентское извлечение текста: TXT/MD, DOCX (mammoth), PDF (pdfjs-dist)
- `src/lib/samples.ts` — 3 демо-примера документов
- `src/lib/storage.ts` — localStorage: язык, история проверок (макс. 10); `clearLegacyKeys` стирает ключи старого пейволла
- `src/components/` — `LanguageSwitcher`, `ReportView` (всегда полный отчёт), `SideDrawer` (Terms/Privacy/Recent)
- `src/app/api/analyze/route.ts` — POST: Gemini API при наличии `GEMINI_API_KEY`/`GEMINI_MODEL`, иначе `{mode:"local"}` → клиент использует локальный анализ
- `src/app/icon.svg` — SVG-фавиконка

## Notes
- Пейволл удалён: тарифов, цен, PaymentModal/PricingCards нет. Отчёт всегда полный.
- Анализ: клиент сначала пробует `/api/analyze` (таймаут 10с), при `{mode:"local"}`/ошибке — локальные эвристики.
- Локальные находки имеют `ruleId` → переводы из i18n; Gemini-находки несут `custom.{title,why,ask}`.
