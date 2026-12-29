'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Info,
  Landmark,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { REGIONAL_ECOSYSTEM_DATA } from '@/lib/data/regionalEcosystemIndex';
import {
  EntrepreneurReadinessEngine,
  type EntrepreneurArchetypeInput,
} from '@/lib/engine/entrepreneurReadiness';
import { FinancialCalculator } from '@/lib/financial/financial-plan';

const STATES = [...Object.keys(REGIONAL_ECOSYSTEM_DATA), 'Other / Baseline'];

interface SliderFieldProps {
  label: string;
  helper: string;
  value: number;
  min?: number;
  max?: number;
  suffix?: string;
  onChange: (value: number) => void;
}

function SliderField({
  label,
  helper,
  value,
  min = 0,
  max = 10,
  suffix = '/10',
  onChange,
}: SliderFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-800">{label}</span>
        <span className="font-mono font-bold text-amber-800">
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-amber-600 cursor-pointer"
      />
      <p className="text-[11px] text-slate-500">{helper}</p>
    </div>
  );
}

export default function ReadinessPage() {
  const [marginText, setMarginText] = useState('');
  const [input, setInput] = useState<EntrepreneurArchetypeInput>({
    industryExperienceYears: 0,
    managementExperience: 0,
    educationLevel: 0,
    recordKeepingHabits: 0,
    businessPlanning: 0,
    professionalAdviceAccess: 0,
    staffingPlanAdequacy: 0,
    needForAchievement: 0,
    riskTolerance: 0,
    selfConfidence: 0,
    familyBusinessBackground: 0,
    socioculturalSupport: 0,
    availableMarginCapital: 0,
    stateName: '',
  });

  const update = <K extends keyof EntrepreneurArchetypeInput>(
    key: K,
    val: EntrepreneurArchetypeInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const marginValue = Math.max(0, Number(marginText) || 0);
  const fullInput = useMemo(
    () => ({ ...input, availableMarginCapital: marginValue }),
    [input, marginValue]
  );

  const result = useMemo(
    () => EntrepreneurReadinessEngine.calculateScore(fullInput, true),
    [fullInput]
  );
  const concessional = useMemo(
    () => FinancialCalculator.calculateConcessionalPlan(marginValue),
    [marginValue]
  );

  const bandStyle =
    result.overallScore >= 75
      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
      : result.overallScore >= 50
      ? 'bg-amber-50 border-amber-300 text-amber-950'
      : 'bg-sky-50 border-sky-300 text-sky-950';

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 pb-20">
      <section className="bg-white border-b border-slate-200 py-12">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl text-center space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
            <Compass className="h-3.5 w-3.5 text-amber-600" />
            <span>Explainable 3-Layer AHP Deterministic Engine</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Journey Readiness Assessment
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Transparent multi-criteria readiness scoring based on Saaty&apos;s Analytic Hierarchy Process (CR &lt; 0.10), your 10/90 concessional financial structure, and regional ecosystem factors — never a black-box failure probability.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 max-w-6xl pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Controls */}
        <div className="lg:col-span-7 space-y-5">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              A. Experience &amp; Human Capital (17.0% AHP weight)
            </h2>
            <SliderField
              label="Prior Industry Experience"
              helper="Years worked in this trade or a closely related activity (capped at 10 yrs for scoring)."
              value={input.industryExperienceYears}
              min={0}
              max={20}
              suffix=" yrs"
              onChange={(v) => update('industryExperienceYears', v)}
            />
            <SliderField
              label="Management / Supervisory Experience"
              helper="Experience handling cash, purchasing, suppliers, or staff."
              value={input.managementExperience}
              onChange={(v) => update('managementExperience', v)}
            />
            <SliderField
              label="Formal Education & Vocational Training"
              helper="Schooling, ITI, RSETI, or skill certification level."
              value={input.educationLevel}
              onChange={(v) => update('educationLevel', v)}
            />
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              B. Preparedness &amp; Process (47.3% AHP weight)
            </h2>
            <SliderField
              label="Record-Keeping Habits"
              helper="Regular tracking of daily sales, expenses, and stock in a ledger or app."
              value={input.recordKeepingHabits}
              onChange={(v) => update('recordKeepingHabits', v)}
            />
            <SliderField
              label="Written Business Planning"
              helper="Clarity on pricing, machines, break-even, and customer segments."
              value={input.businessPlanning}
              onChange={(v) => update('businessPlanning', v)}
            />
            <SliderField
              label="Access to Mentors / Professional Advice"
              helper="Contact with DIC officers, CA, bank mitra, SHG federations, or experienced peers."
              value={input.professionalAdviceAccess}
              onChange={(v) => update('professionalAdviceAccess', v)}
            />
            <SliderField
              label="Staffing Plan Adequacy"
              helper="Clear plan for who runs daily operations and handles peak demand."
              value={input.staffingPlanAdequacy}
              onChange={(v) => update('staffingPlanAdequacy', v)}
            />
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              C. Entrepreneurial Traits &amp; D. Support (35.7% AHP weight)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SliderField
                label="Need for Achievement"
                helper="Commitment to building sustainable income."
                value={input.needForAchievement}
                onChange={(v) => update('needForAchievement', v)}
              />
              <SliderField
                label="Calculated Risk Tolerance"
                helper="Comfort navigating early-month uncertainty."
                value={input.riskTolerance}
                onChange={(v) => update('riskTolerance', v)}
              />
              <SliderField
                label="Self-Confidence"
                helper="Confidence speaking with buyers and lenders."
                value={input.selfConfidence}
                onChange={(v) => update('selfConfidence', v)}
              />
              <SliderField
                label="Family Business Background"
                helper="Prior exposure to household trade."
                value={input.familyBusinessBackground}
                onChange={(v) => update('familyBusinessBackground', v)}
              />
              <div className="sm:col-span-2">
                <SliderField
                  label="Family & Community Support"
                  helper="Practical encouragement from household and local network."
                  value={input.socioculturalSupport}
                  onChange={(v) => update('socioculturalSupport', v)}
                />
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-amber-200 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Layer 2 (Financial 10/90) &amp; Layer 3 (State Ecosystem)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="readiness-margin"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Available 10% Margin Capital (₹)
                </label>
                <input
                  id="readiness-margin"
                  type="number"
                  min={1000}
                  step={1000}
                  value={marginText}
                  placeholder="e.g. 50000"
                  onChange={(e) => setMarginText(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono font-semibold focus:outline-none focus:border-amber-600"
                />
              </div>
              <div>
                <label
                  htmlFor="readiness-state"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  State / Ecosystem Baseline
                </label>
                <select
                  id="readiness-state"
                  value={input.stateName}
                  onChange={(e) => update('stateName', e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-amber-600"
                >
                  <option value="">Select your state...</option>
                  {STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Live Output Panel */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className={`p-6 rounded-3xl border-2 shadow-sm space-y-4 ${bandStyle}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider font-bold">
                Journey Readiness Score
              </span>
              <span className="text-4xl font-extrabold font-mono">{result.overallScore}/100</span>
            </div>
            <div className="text-sm font-bold">{result.readinessBand}</div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-black/10 text-xs font-mono">
              <div>
                <div className="text-[10px] font-sans opacity-75">Archetype (60%)</div>
                <strong>{result.layer1ArchetypeScore}/100</strong>
              </div>
              <div>
                <div className="text-[10px] font-sans opacity-75">Financial (40%)</div>
                <strong>{result.layer2FinancialScore}/100</strong>
              </div>
              <div>
                <div className="text-[10px] font-sans opacity-75">Region Mult.</div>
                <strong>×{result.layer3RegionalMultiplier.toFixed(2)}</strong>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed opacity-90">{result.regionalExplanation}</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <Landmark className="h-4 w-4 text-amber-700" />
                Concessional 10/90 Routing Preview
              </span>
              <span className="font-mono font-bold text-amber-800">{concessional.schemeName}</span>
            </div>
            {!concessional.outOfRange ? (
              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-sans text-slate-500">Project Cost (100%)</div>
                  <strong>₹{Math.round(concessional.projectCost).toLocaleString('en-IN')}</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-sans text-slate-500">Effective 90% Loan</div>
                  <strong>₹{Math.round(concessional.effectiveLoan).toLocaleString('en-IN')}</strong>
                </div>
              </div>
            ) : (
              <p className="text-red-700">{concessional.warningMessage}</p>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4 text-xs">
            <div>
              <h3 className="font-bold text-emerald-900 flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Top Positive Drivers
              </h3>
              <ul className="space-y-1 text-slate-700 list-disc list-inside">
                {result.topPositiveFactors.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-amber-900 flex items-center gap-1.5 mb-2">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                Highest-Impact Areas to Strengthen
              </h3>
              <ul className="space-y-1 text-slate-700 list-disc list-inside">
                {result.areasToStrengthen.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 mb-2">Recommended Next Actions</h3>
              <ul className="space-y-1 text-slate-700 list-disc list-inside">
                {result.recommendedNextActions.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
          </div>

          {result.debug && (
            <details className="p-4 rounded-2xl bg-white border border-slate-200 text-xs">
              <summary className="font-bold text-slate-800 cursor-pointer">
                Inspect All 12 AHP Factor Weights &amp; Contributions
              </summary>
              <div className="mt-3 space-y-1.5 font-mono text-[11px]">
                {result.debug.factors.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between border-b border-slate-100 pb-1 gap-2"
                  >
                    <span className="font-sans text-slate-700 truncate">{f.name}</span>
                    <span className="shrink-0 text-slate-500">
                      {f.score} × {f.weight.toFixed(4)} ={' '}
                      <strong className="text-slate-900">{f.contribution.toFixed(2)}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </details>
          )}

          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-[11px] text-amber-950 flex items-start gap-2">
            <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <p>
              This score uses literature-informed AHP weights and representative demo ecosystem indices (not empirical outcome probabilities). Ready to plan the venture itself?
            </p>
          </div>

          <Link href={marginValue > 0 ? `/agent?budget=${encodeURIComponent(String(marginValue))}` : '/agent'}>
            <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-3 rounded-xl shadow-sm flex items-center justify-center gap-2">
              <span>Build Live DPR With This Margin</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
