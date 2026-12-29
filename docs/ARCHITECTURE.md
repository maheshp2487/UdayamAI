# UdayamAI Architecture

## High-Level Flow

1. **Manual Onboarding (`/agent`)**: Collects business idea, optional shop name, district/state, rural/urban classification, premises type, starting savings, operating scale, social category, and experience level in English, Hindi, or Tamil.
2. **Multi-Stage Appraisal Pipeline (`src/lib/agent/orchestrator.ts`)**:
   - **Market Intelligence Stage** (`MarketAnalysisSchema`): Evaluates local market reach, demand drivers, competitive saturation, pricing range, regional advantages, risks, and mitigations.
   - **Technical Costing & Licensing Stage** (`TechnicalEstimateSchema`): Produces itemized machinery estimates, unit selling price vs variable unit cost, monthly fixed overheads (separate from raw materials), setup timeline, and statutory licenses.
   - **Deterministic Financial & Scheme Engine** (`src/lib/agent/finance.ts`, `src/lib/agent/tools.ts`, `src/lib/financial/financial-plan.ts`): Reconciles CapEx and Means of Finance to 100%, computes reducing-balance EMI, DSCR, break-even volume, PMEGP / PM SVANidhi / MUDRA / CGTMSE eligibility, and the 10/90 concessional quarterly moratorium & amortization schedule.
   - **Guardrail & Solvency Audit**: Flags margin shortfalls, negative gross margins, DSCR `< 1.25×`, or unusually optimistic projections (`DSCR > 6.0×`).
   - **Strategy Synthesis Stage** (`StrategySynthesisSchema`): Writes the executive summary, 4-quadrant SWOT, 4-phase milestones, and bank-manager talking points grounded in the verified metrics.
3. **API Layer (`src/app/api/`)**:
   - `POST /api/agent` — Zod-validated endpoint supporting NDJSON streaming (`?stream=1`) and standard JSON responses.
   - `POST /api/chat` — Multi-turn assistant grounded in `VentureChatContext`.
   - `POST /api/advisory` — Concessional 10/90 structuring paired with AI viability assessment.
   - `GET/POST /api/feedback` — Validated local feedback storage (`.data/feedback.json`).
   - `GET /api/health` — Configuration status and financial engine boundary self-tests.
4. **AHP Journey Readiness (`/readiness`)**:
   - Deterministic 3-layer model (`src/lib/engine/entrepreneurReadiness.ts`, `archetypeWeights.ts`, `src/lib/data/regionalEcosystemIndex.ts`).
5. **UI Layer**:
   - Next.js 16 App Router, React 19, Tailwind CSS v4, Recharts, and shared `LanguageProvider` (`src/lib/i18n/LanguageContext.tsx`).
   - Modular appraisal components under `src/components/agent/`, including A4 print-only dossier export (`PrintableDpr.tsx`).
