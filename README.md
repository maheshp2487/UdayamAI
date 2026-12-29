# UdayamAI

**Hyper-local business advisory and financial structuring for Indian micro-entrepreneurs.**

UdayamAI is a multilingual web platform for **hyper-local business advisory and concessional financial structuring** for Indian rural and semi-urban micro-entrepreneurs.

## Features

- **Project Appraisal Studio (`/agent`)**
  - Five-step manual onboarding for any business idea, optional shop name, district/state, rural/urban area, premises, starting savings, scale, social category, and experience.
  - Multi-stage analysis combining live AI market intelligence, equipment costing, and strategic synthesis with deterministic banking math.
  - Real-time NDJSON progress streaming as each appraisal stage completes.
  - Seven interactive report sections: Capital & Loan (`3Y / 5Y / 7Y` tenure switcher), Equipment Quotes, Daily Profit & Cashflow, Government Schemes, Market & SWOT, Launch Timeline & Licenses, and Sensitivity Simulator.
  - Full multi-section A4 print/PDF dossier export.
- **Scheme Matching & 10/90 Concessional Structuring**
  - Evaluates eligibility across **PMEGP** (15%–35% back-ended capital subsidy), **PM SVANidhi**, **MUDRA** (Shishu / Kishor / Tarun), and **CGTMSE**.
  - Implements the **10/90 concessional lending rule** with Micro Finance (`≤ ₹1.40L`, `6.5%`, `3 yr`, `3 mo` moratorium) and Term Loan (`≤ ₹50L`, `8.0%`, `7 yr`, `6 mo` moratorium) routing plus quarterly amortization schedules.
  - Computes reconciled Means of Finance, reducing-balance EMI, daily break-even volume, ROI, payback period, and Debt Service Coverage Ratio (DSCR) with transparent risk alerts.
- **Journey Readiness Assessment (`/readiness`)**
  - Explainable 3-layer **Analytic Hierarchy Process (AHP)** scoring model across 12 named factors (`CR < 0.10`), financial readiness via the 10/90 loan engine, and a bounded regional ecosystem multiplier (`±15%`).
- **Multilingual Support (`EN` / `हिन्दी` / `தமிழ்`)**
  - Shared language context spanning navigation, questionnaires, generated reports, and the context-aware assistant.
- **Context-Aware Assistant**
  - Floating multi-turn advisor grounded in the active project report figures.
- **Local DPR Archive (`/dashboard`), Feedback (`/feedback`) & System Diagnostics (`/admin`)**
  - Browser-local archive to reopen, edit, export JSON, or delete saved project reports.
  - Feedback submission endpoint (`/api/feedback`) and health/boundary self-test endpoint (`/api/health`).

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui primitives, Lucide icons
- **Charts**: Recharts
- **Validation**: Zod
- **AI SDK**: `@google/genai` (structured JSON with schema validation and multi-turn chat)

## Getting Started

```bash
npm install
cp .env.example .env
# Add your GOOGLE_GEMINI_API_KEY to .env
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `GOOGLE_GEMINI_API_KEY` | For AI appraisal & chat | API key from Google AI Studio |
| `GEMINI_MODEL` | Optional | Overrides the default model |

> Deterministic engines (**10/90 loan structuring**, **quarterly amortization**, and **AHP Journey Readiness**) work without an API key.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript strict checks |
| `npm test` | Run deterministic financial, scheme, and AHP unit tests |

## Project Structure

```text
src/
├── app/                 # App Router pages & API route handlers
│   ├── agent/           # 5-step appraisal studio & interactive DPR report
│   ├── readiness/       # 3-layer AHP Journey Readiness assessment
│   ├── dashboard/       # Browser-local saved DPR archive
│   ├── business-ideas/  # Direct custom idea launcher
│   ├── methodology/     # Architecture & financial formulas
│   ├── about/           # Platform overview
│   ├── feedback/        # User feedback form
│   ├── admin/           # System health, boundary tests & feedback summary
│   └── api/             # agent, chat, advisory, feedback, health
├── components/
│   ├── agent/           # Wizard, progress tracker, report tabs & printable DPR
│   ├── layout/          # Responsive multilingual Header & Footer
│   └── ui/              # Shared UI components & FloatingCopilot
└── lib/
    ├── agent/           # Orchestrator, finance helpers, scheme matching, Zod schemas
    ├── ai/              # Server-side Gemini client
    ├── data/            # Regional ecosystem baseline index
    ├── engine/          # AHP Journey Readiness engine & weights
    ├── financial/       # Concessional 10/90 loan calculator
    └── i18n/            # LanguageContext & EN/HI/TA translations
scripts/
└── run-tests.mjs        # Unit & boundary test runner
docs/                    # Domain spec, architecture & methodology docs
```

## Documentation

- [Domain Specification](docs/DOMAIN_SPEC.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Setup Guide](docs/SETUP_GUIDE.md)
- [Readiness Model Methodology](docs/READINESS_MODEL_METHODOLOGY.md)
- [Feature Coverage Matrix](docs/FEATURE_COVERAGE.md)

## Disclaimer

Financial estimates, equipment quotes, and AI-generated narratives are advisory planning aids. Borrowers should confirm supplier GST quotations, statutory licensing requirements, and final loan/subsidy terms with their lending bank branch.
