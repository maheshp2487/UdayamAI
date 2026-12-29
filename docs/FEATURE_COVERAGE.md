# Feature Coverage Matrix

| Capability | UdayamAI Implementation | Status |
| :--- | :--- | :--- |
| Geographic location input | `/agent` Question 2 (District/State + Rural/Urban) | Implemented |
| Margin capital input | `/agent` Question 4, `/readiness`, `/api/advisory` | Implemented |
| Business idea & category input | `/agent` Question 1 (manual entry + optional business name) | Implemented |
| 5–10 km+ market reach | Market Intelligence stage in `SwotTab` & `PrintableDpr` | Implemented |
| Opportunity & competitor mapping | Local catchment, drivers, saturation & competitor analysis | Implemented |
| SWOT & threat identification | 4-quadrant SWOT, critical risks & mitigations | Implemented |
| Product market value & pricing | Pricing strategy range & unit economics | Implemented |
| Project cost calculation (10/90) | `FinancialCalculator.calculateConcessionalPlan` (`src/lib/financial/financial-plan.ts`) | Implemented |
| 90% loan & caps | Micro `≤ ₹1.40L` (`₹1.25L` cap) & Term `≤ ₹50L` (`₹45L` cap) | Implemented |
| Micro / Term auto-routing | Shown in `/agent` Schemes tab, `/readiness`, and `/api/advisory` | Implemented |
| Quarterly EMI & moratorium | Simple interest capitalization + reducing-balance quarterly schedule | Implemented |
| Fixed & variable operating costs | Separate fixed overheads + per-unit variable input costs | Implemented |
| Journey Readiness (AHP) | Interactive 3-layer `/readiness` page exposing all 12 factors | Implemented |
| Multilingual support | Shared `LanguageProvider` (`EN` / `हिन्दी` / `தமிழ்`) | Implemented |
| Contextual AI guidance | Multi-turn `/api/chat` grounded in active DPR context | Implemented |
| Printable feasibility dossier | `PrintableDpr.tsx` exports all sections on A4 via browser Print/PDF | Implemented |
| Saved reports archive | `/dashboard` local archive with reopen, edit & JSON export | Implemented |
| System health & boundary tests | `/api/health` and `/admin` diagnostics dashboard | Implemented |
