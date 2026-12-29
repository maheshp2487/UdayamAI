'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Building,
  Calculator,
  Compass,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export default function MethodologyPage() {
  const { language } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 pb-20">
      <section className="bg-white border-b border-slate-200 py-12 md:py-16">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl text-center space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
            <span>
              {language === 'hi'
                ? 'बैंक ऋण एवं पारदर्शी गणना पद्धति'
                : language === 'ta'
                ? 'வங்கி கடன் & வெளிப்படையான கணக்கீட்டு முறை'
                : 'Transparent Multi-Agent & Deterministic Methodology'}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            How UdayamAI Evaluates Feasibility &amp; Credit
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Every qualitative insight is generated live by specialist Gemini agents with strict schema validation, while every financial figure is calculated deterministically in audited TypeScript engines.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 max-w-4xl pt-10 space-y-8">
        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-amber-200/70 shadow-xs space-y-4">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Building className="h-5 w-5 text-amber-600" />
            Separation of AI Reasoning &amp; Financial Math
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            Large language models should never compute loan amortization, DSCR, or subsidy caps by guesswork, and static spreadsheets should never pretend to know local market demand. UdayamAI strictly separates the two:
          </p>
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-950 leading-relaxed">
            <strong>Transparent Underwriting:</strong> Qualitative insights are generated from your inputs using structured schemas, while financial ratios are computed deterministically. When DSCR falls below 1.25× or savings fall short of statutory margin, the platform surfaces the warning openly.
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">The 5-Step Live Appraisal Pipeline</h2>
          <div className="grid grid-cols-1 gap-4">
            {[
              {
                num: '01',
                title: 'Agent 1 — Hyper-Local Market Intelligence',
                sub: 'Live Gemini structured JSON validated with Zod',
                desc: 'Assesses buyer demographics, 5–25 km market reach, competitive saturation, pricing range, regional advantages, risks, and mitigations tailored to the specific district and business idea.',
              },
              {
                num: '02',
                title: 'Agent 2 — Technical Machinery, OpEx & Licensing',
                sub: 'Live itemized commercial estimates',
                desc: 'Produces itemized machinery/asset estimates, unit selling price, variable raw-material unit cost, realistic daily sales volume, monthly fixed overheads (kept separate from variable inputs to prevent double-counting), and statutory Indian licenses.',
              },
              {
                num: '03',
                title: 'Deterministic Financial & Scheme Engine',
                sub: 'Pure math — PMEGP, MUDRA, PM SVANidhi, CGTMSE & 10/90 Loans',
                desc: 'Reconciles CapEx = sum of equipment lines, enforces statutory 5% (special) / 10% (general) margin, computes reducing-balance EMI, exact DSCR, break-even volume, back-ended PMEGP subsidy (15%–35%), and the 10/90 concessional quarterly moratorium & amortization schedule.',
              },
              {
                num: '04',
                title: 'Guardrail & Solvency Audit',
                sub: 'Transparent underwriting checks',
                desc: 'Checks Means of Finance reconciliation (100%), margin adequacy/shortfall, positive gross contribution, and true DSCR ≥ 1.25×. Surfaces actionable warnings transparently when checks fail.',
              },
              {
                num: '05',
                title: 'Agent 3 — Strategy, SWOT & DPR Synthesis',
                sub: 'Grounded strictly in verified numbers',
                desc: 'Writes the plain-language executive summary, 4-quadrant SWOT, 4-phase launch roadmap, and bank-manager talking points quoting the exact verified metrics from Step 3.',
              },
            ].map((item) => (
              <div
                key={item.num}
                className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2"
              >
                <div className="flex items-center space-x-3">
                  <div className="h-8 w-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800 font-mono font-bold text-xs">
                    {item.num}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                    <span className="text-xs text-slate-500">{item.sub}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-amber-200/70 shadow-xs space-y-5">
          <div className="flex items-center space-x-2">
            <Calculator className="h-5 w-5 text-amber-600" />
            <h3 className="text-lg font-bold text-slate-900">Canonical Mathematical Formulas</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-900">Debt Service Coverage Ratio (DSCR)</div>
              <div className="p-2.5 rounded-lg bg-white border border-slate-200 font-mono text-xs text-amber-900 font-semibold">
                DSCR = (Annual Revenue − Annual OpEx) / (12 × Monthly EMI)
              </div>
              <p className="text-[11px] text-slate-500">
                Standard bank underwriting benchmark: DSCR ≥ 1.25× (Prime ≥ 1.50×). Values below 1.25× are reported honestly without clamping.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-900">Break-Even Unit Volume</div>
              <div className="p-2.5 rounded-lg bg-white border border-slate-200 font-mono text-xs text-amber-900 font-semibold">
                BEP/mo = (Fixed OpEx + Monthly EMI) / (Unit Price − Unit Cost)
              </div>
              <p className="text-[11px] text-slate-500">
                Divided by operating days per month (25–28) to show exact daily sales needed to cover all overheads and loan payments.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 md:col-span-2">
              <div className="text-xs font-bold text-slate-900">Concessional 10/90 Loan Routing</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Project Cost</strong> = Margin ÷ 0.10 &nbsp;|&nbsp; <strong>Requested Loan</strong> = Project Cost × 0.90
                <br />• <strong>Micro Finance Scheme</strong> (Project Cost ≤ ₹1.40 Lakh): 6.5% p.a., 3 years, 3-month moratorium, loan capped at ₹1.25 Lakh.
                <br />• <strong>Term Loan Scheme</strong> (₹1.40 Lakh &lt; Project Cost ≤ ₹50 Lakh): 8.0% p.a., 7 years, 6-month moratorium, loan capped at ₹45 Lakh.
                <br />• Simple interest accrues and capitalizes during moratorium quarters, followed by reducing-balance quarterly EMI.
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Compass className="h-5 w-5 text-amber-600" />
            3-Layer AHP Journey Readiness Model
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            Derived using Saaty&apos;s Analytic Hierarchy Process (all pairwise matrices CR &lt; 0.10): <strong>Layer 1 Archetype (60%)</strong> across 12 named factors (Experience 17.0%, Preparedness 47.3%, Traits 28.4%, Support 7.3%), <strong>Layer 2 Financial Feasibility (40%)</strong> reusing the 10/90 loan engine, and <strong>Layer 3 Regional Ecosystem Multiplier (±15%)</strong>. Weights are literature-informed baselines and intentionally never presented as failure probabilities.
          </p>
          <div className="pt-1">
            <Link href="/readiness">
              <Button variant="outline" size="sm" className="border-amber-300 text-amber-900 hover:bg-amber-50 text-xs font-semibold">
                Try Journey Readiness Assessment <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="p-8 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white text-center space-y-4 shadow-md">
          <h3 className="text-xl sm:text-2xl font-bold">Run a Live Appraisal</h3>
          <p className="text-xs sm:text-sm text-amber-100 max-w-xl mx-auto leading-relaxed">
            Enter any enterprise idea and watch the multi-agent pipeline and deterministic engines build your bank-ready dossier live.
          </p>
          <Link href="/agent">
            <Button className="bg-white hover:bg-amber-50 text-amber-950 font-bold px-6 py-3 rounded-xl shadow-md text-xs">
              Launch Feasibility Studio <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
