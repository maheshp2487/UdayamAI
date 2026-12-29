'use client';

import { Suspense, useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  Calculator,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Coins,
  Edit3,
  FileText,
  IndianRupee,
  Printer,
  RefreshCw,
  ShieldCheck,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FloatingCopilot } from '@/components/ui/FloatingCopilot';
import { recomputeEconomicsForTenure } from '@/lib/agent/finance';
import type {
  AgentInput,
  AgentResult,
  AgentStep,
  AgentStreamEvent,
} from '@/lib/agent/types';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import {
  formatINR,
  formatLakhs,
  loadSavedAppraisals,
  persistSavedAppraisal,
  REPORT_TAB_ORDER,
  type AgentFormDraft,
  type ReportTabId,
  type SavedAppraisal,
} from '@/components/agent/constants';
import { ExecutionProgress } from '@/components/agent/ExecutionProgress';
import { OnboardingWizard } from '@/components/agent/OnboardingWizard';
import { PrintableDpr } from '@/components/agent/PrintableDpr';
import { CapitalSummaryTab } from '@/components/agent/tabs/CapitalSummaryTab';
import { EconomicsTab } from '@/components/agent/tabs/EconomicsTab';
import { EquipmentTab } from '@/components/agent/tabs/EquipmentTab';
import { SchemesTab } from '@/components/agent/tabs/SchemesTab';
import { SimulatorTab } from '@/components/agent/tabs/SimulatorTab';
import { SwotTab } from '@/components/agent/tabs/SwotTab';
import { TimelineTab } from '@/components/agent/tabs/TimelineTab';

function parseOptionalEnum<T extends string>(
  value: string | null,
  allowed: readonly T[]
): T | '' {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : '';
}

const VALID_SCALES = [
  'Micro / Mobile Kiosk',
  'Standard Small Commercial Unit',
  'Expanded Facility / Production Plant',
] as const;
const VALID_PREMISES = [
  'Roadside Kiosk / Cart',
  'Rented Commercial Space',
  'Owned Land / House Front',
] as const;
const VALID_CATEGORIES = [
  'General',
  'Women',
  'SC / ST',
  'OBC / Minorities',
  'Ex-Servicemen',
] as const;
const VALID_AREAS = ['Rural', 'Urban'] as const;

const subscribeNoop = () => () => {};
const getClientFlag = () => true;
const getServerFlag = () => false;

function AgentStudioContent() {
  const searchParams = useSearchParams();
  const isClient = useSyncExternalStore(subscribeNoop, getClientFlag, getServerFlag);
  const savedId = searchParams.get('savedId');

  if (savedId && !isClient) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center text-slate-600">
        <div className="flex items-center space-x-3">
          <RefreshCw className="h-5 w-5 animate-spin text-amber-600" />
          <span>Loading saved project report...</span>
        </div>
      </div>
    );
  }

  const initialSaved =
    savedId && isClient
      ? loadSavedAppraisals().find((item) => item.id === savedId && Boolean(item.result)) ?? null
      : null;

  const instanceKey = initialSaved?.id ?? searchParams.toString();
  return (
    <AgentStudioInner
      key={instanceKey}
      searchParams={searchParams}
      initialSaved={initialSaved}
    />
  );
}

function AgentStudioInner({
  searchParams,
  initialSaved,
}: {
  searchParams: ReturnType<typeof useSearchParams>;
  initialSaved: SavedAppraisal | null;
}) {
  const { language, t } = useLanguage();

  const [wizardStep, setWizardStep] = useState<number>(initialSaved?.result ? 7 : 1);
  const [activeReportTab, setActiveReportTab] = useState<ReportTabId>('summary');
  const [showQuickRefiner, setShowQuickRefiner] = useState(false);
  const [showTrace, setShowTrace] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [loanTenureYears, setLoanTenureYears] = useState<number>(
    initialSaved?.result?.economics.tenureYears || 5
  );

  const [form, setForm] = useState<AgentFormDraft>(() => {
    if (initialSaved) {
      return {
        idea: initialSaved.inputs.idea,
        businessName: initialSaved.inputs.businessName || '',
        location: initialSaved.inputs.location,
        budget: String(initialSaved.inputs.budget),
        businessScale: initialSaved.inputs.businessScale,
        premisesType: initialSaved.inputs.premisesType,
        experienceLevel: initialSaved.inputs.experienceLevel,
        entrepreneurCategory: initialSaved.inputs.entrepreneurCategory,
        areaType: initialSaved.inputs.areaType,
      };
    }
    return {
      idea: searchParams.get('idea') || '',
      businessName: searchParams.get('name') || '',
      location: searchParams.get('location') || '',
      budget: searchParams.get('budget') || '',
      businessScale: parseOptionalEnum(searchParams.get('scale'), VALID_SCALES),
      premisesType: parseOptionalEnum(searchParams.get('premises'), VALID_PREMISES),
      experienceLevel: '',
      entrepreneurCategory: parseOptionalEnum(searchParams.get('category'), VALID_CATEGORIES),
      areaType: parseOptionalEnum(searchParams.get('area'), VALID_AREAS),
    };
  });

  const [submittedInput, setSubmittedInput] = useState<AgentInput | null>(
    initialSaved?.inputs ?? null
  );
  const [liveSteps, setLiveSteps] = useState<AgentStep[]>([]);
  const [result, setResult] = useState<AgentResult | null>(initialSaved?.result ?? null);
  const [error, setError] = useState<string | null>(null);

  const updateField = useCallback(
    <K extends keyof AgentFormDraft>(field: K, value: AgentFormDraft[K]) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const effectiveEconomics = useMemo(() => {
    if (!result) return null;
    return recomputeEconomicsForTenure(result.economics, loanTenureYears);
  }, [result, loanTenureYears]);

  const handleSave = useCallback((inputsToSave: AgentInput, resultToSave: AgentResult) => {
    const saved = persistSavedAppraisal(inputsToSave, resultToSave);
    if (saved) {
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    }
  }, []);

  const handleExecuteAppraisal = async () => {
    const budgetNum = Number(form.budget);
    if (form.idea.trim().length < 3) {
      setError('Please enter your business idea in Question 1.');
      setWizardStep(1);
      return;
    }
    if (form.location.trim().length < 2 || !form.areaType) {
      setError('Please enter your location and select Rural or Urban in Question 2.');
      setWizardStep(2);
      return;
    }
    if (!form.premisesType) {
      setError('Please choose your premises type in Question 3.');
      setWizardStep(3);
      return;
    }
    if (!form.budget.trim() || !Number.isFinite(budgetNum) || budgetNum < 5000 || !form.businessScale) {
      setError('Please enter your savings (min ₹5,000) and select scale in Question 4.');
      setWizardStep(4);
      return;
    }
    if (!form.entrepreneurCategory || !form.experienceLevel) {
      setError('Please select your category and experience level in Question 5.');
      setWizardStep(5);
      return;
    }

    const payload: AgentInput = {
      idea: form.idea.trim(),
      businessName: form.businessName.trim() || undefined,
      location: form.location.trim(),
      budget: budgetNum,
      businessScale: form.businessScale,
      premisesType: form.premisesType,
      experienceLevel: form.experienceLevel,
      entrepreneurCategory: form.entrepreneurCategory,
      areaType: form.areaType,
      language,
    };

    setError(null);
    setLiveSteps([]);
    setWizardStep(6);
    setShowQuickRefiner(false);

    try {
      const res = await fetch('/api/agent?stream=1', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/x-ndjson',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || 'Failed to start project appraisal.');
      }
      if (!res.body) {
        throw new Error('Streaming response unavailable.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let completedResult: AgentResult | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          const event = JSON.parse(trimmed) as AgentStreamEvent;
          if (event.type === 'step_start') {
            setLiveSteps((prev) => {
              const idx = prev.findIndex((s) => s.id === event.step.id);
              if (idx >= 0) {
                const next = [...prev];
                next[idx] = event.step;
                return next;
              }
              return [...prev, event.step];
            });
          } else if (event.type === 'step_complete') {
            setLiveSteps((prev) => prev.map((s) => (s.id === event.step.id ? event.step : s)));
          } else if (event.type === 'complete') {
            completedResult = event.result;
          } else if (event.type === 'error') {
            throw new Error(event.message);
          }
        }
      }

      if (!completedResult) {
        throw new Error('Appraisal ended before returning a complete report.');
      }

      setSubmittedInput(payload);
      setResult(completedResult);
      setLoanTenureYears(completedResult.economics.tenureYears || 5);
      setActiveReportTab('summary');
      setWizardStep(7);
      handleSave(payload, completedResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete the appraisal right now. Please try again.'
      );
      setWizardStep(5);
    }
  };

  const currentTabIdx = REPORT_TAB_ORDER.indexOf(activeReportTab);

  const outputSections =
    result && effectiveEconomics
      ? [
          {
            id: 'summary' as const,
            num: '01',
            label: t.tabSummary,
            shortDesc: formatLakhs(effectiveEconomics.capex),
            icon: IndianRupee,
          },
          {
            id: 'equipment' as const,
            num: '02',
            label: t.tabEquipment,
            shortDesc: `${effectiveEconomics.capexBreakdown.length} items`,
            icon: Calculator,
          },
          {
            id: 'economics' as const,
            num: '03',
            label: t.tabEconomics,
            shortDesc: `${formatINR(effectiveEconomics.netMonthlyProfit)}/mo`,
            icon: TrendingUp,
          },
          {
            id: 'schemes' as const,
            num: '04',
            label: t.tabSchemes,
            shortDesc: `${result.schemes[0]?.subsidyPercent ?? 0}%`,
            icon: Coins,
          },
          {
            id: 'swot' as const,
            num: '05',
            label: t.tabSwot,
            shortDesc: result.market.competitiveSaturation,
            icon: ShieldCheck,
          },
          {
            id: 'timeline' as const,
            num: '06',
            label: t.tabTimeline,
            shortDesc: `${effectiveEconomics.annualRoiPercent}% ROI`,
            icon: CheckSquare,
          },
          {
            id: 'simulator' as const,
            num: '07',
            label: t.tabSimulator,
            shortDesc: 'What-If',
            icon: Sliders,
          },
        ]
      : [];

  return (
    <div className="flex flex-col min-h-screen w-full min-w-0 bg-slate-50/70 text-slate-900 pb-28 print:pb-0 print:bg-white">
      <div className="print:hidden border-b border-amber-200/80 bg-white/95 backdrop-blur-md sticky top-16 z-30 py-3 shadow-2xs">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white shadow-xs shrink-0">
              <FileText className="h-4 w-4" />
            </div>
            <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
              {t.navFeasibility}
            </h1>
          </div>

          {wizardStep === 7 && result && submittedInput && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowQuickRefiner(!showQuickRefiner)}
                className="bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100 text-xs h-8 font-semibold"
              >
                <Edit3 className="h-3.5 w-3.5 mr-1 text-amber-700 shrink-0" />
                <span>{showQuickRefiner ? 'Close' : t.btnModifyInputs}</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSave(submittedInput, result)}
                className="bg-white border-slate-300 text-slate-700 hover:bg-slate-100 text-xs h-8"
              >
                <Bookmark className="h-3.5 w-3.5 mr-1 text-emerald-600 shrink-0" />
                <span>{savedSuccess ? 'Saved!' : t.btnSaveDPR}</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                className="bg-white border-slate-300 text-slate-700 hover:bg-slate-100 text-xs h-8"
              >
                <Printer className="h-3.5 w-3.5 mr-1 shrink-0" />
                <span>{t.btnPrintDPR}</span>
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="print:hidden container mx-auto px-4 sm:px-6 max-w-5xl pt-6 min-w-0">
        {wizardStep <= 5 && (
          <OnboardingWizard
            wizardStep={wizardStep}
            form={form}
            error={error}
            onUpdate={updateField}
            onStepChange={setWizardStep}
            onError={setError}
            onSubmit={handleExecuteAppraisal}
          />
        )}

        {wizardStep === 6 && (
          <ExecutionProgress idea={form.businessName.trim() || form.idea} location={form.location} steps={liveSteps} />
        )}

        {wizardStep === 7 && result && effectiveEconomics && submittedInput && (
          <div className="space-y-6 min-w-0">
            {error && (
              <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start space-x-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span className="break-words">{error}</span>
              </div>
            )}

            {showQuickRefiner && (
              <div className="p-5 rounded-xl bg-amber-50/90 border border-amber-300 shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-amber-200 pb-2 gap-2">
                  <span className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5 min-w-0 break-words">
                    <Edit3 className="h-4 w-4 text-amber-700 shrink-0" />
                    {t.refinerTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowQuickRefiner(false)}
                    className="text-xs text-slate-600 hover:text-slate-900 font-semibold cursor-pointer shrink-0"
                  >
                    Close ✕
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Own Savings (₹)
                    </label>
                    <input
                      type="number"
                      min={5000}
                      step={1000}
                      value={form.budget}
                      onChange={(e) => updateField('budget', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      {t.q2DistrictLabel}
                    </label>
                    <input
                      type="text"
                      value={form.location}
                      onChange={(e) => updateField('location', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      {t.q2AreaLabel}
                    </label>
                    <select
                      value={form.areaType}
                      onChange={(e) =>
                        updateField('areaType', e.target.value as AgentFormDraft['areaType'])
                      }
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                    >
                      <option value="Rural">Rural</option>
                      <option value="Urban">Urban</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      {t.q4ScaleLabel}
                    </label>
                    <select
                      value={form.businessScale}
                      onChange={(e) =>
                        updateField(
                          'businessScale',
                          e.target.value as AgentFormDraft['businessScale']
                        )
                      }
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                    >
                      {VALID_SCALES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuickRefiner(false);
                      setWizardStep(1);
                    }}
                    className="text-xs text-amber-800 hover:underline flex items-center font-semibold cursor-pointer"
                  >
                    <ArrowLeft className="h-3 w-3 mr-1 shrink-0" />
                    Back to Questionnaire
                  </button>
                  <Button
                    size="sm"
                    onClick={handleExecuteAppraisal}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-4"
                  >
                    <RefreshCw className="h-3.5 w-3.5 mr-1 shrink-0" />
                    {t.btnRecalculate}
                  </Button>
                </div>
              </div>
            )}

            {/* Executive Header (no model name, no response time) */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-amber-200/80 shadow-xs space-y-4 min-w-0">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-amber-800 font-bold uppercase tracking-wider mb-1 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="break-words">{t.dprBadge}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight break-words">
                    {result.ventureName}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-2.5">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-medium break-words">
                      {submittedInput.location}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-medium">
                      {submittedInput.areaType}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 font-semibold border border-amber-200">
                      {submittedInput.entrepreneurCategory}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-medium">
                      {submittedInput.premisesType}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto shrink-0">
                  <div
                    className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center space-x-1.5 ${
                      effectiveEconomics.dscr >= 1.25
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border-red-200 text-red-900'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>DSCR: {effectiveEconomics.dscr}x</span>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-bold">
                    Viability: {result.viabilityScore.total}/100
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line break-words">
                {result.executiveSummary}
              </p>

              {/* Expandable Step Summary (no model name, no duration) */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowTrace(!showTrace)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-amber-800 cursor-pointer"
                >
                  {showTrace ? (
                    <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                  )}
                  {showTrace ? 'Hide' : 'View'} Analysis Steps ({result.steps.length})
                </button>
                {showTrace && (
                  <div className="mt-3 grid grid-cols-1 gap-2">
                    {result.steps.map((s) => (
                      <div
                        key={s.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-0.5 min-w-0"
                      >
                        <div className="font-bold text-slate-900 break-words">{s.title}</div>
                        <div className="text-slate-600 break-words">{s.outputSummary}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Responsive 7-Section Explorer — expands cleanly across EN / HI / TA with zero overlap */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2.5">
              {outputSections.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeReportTab === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveReportTab(sec.id)}
                    className={`p-3 rounded-2xl text-left flex flex-col justify-between gap-2 min-w-0 overflow-hidden transition-all cursor-pointer min-h-[96px] ${
                      isActive
                        ? 'bg-gradient-to-br from-amber-600 via-amber-700 to-amber-800 text-white shadow-lg ring-2 ring-amber-300'
                        : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-amber-400 hover:bg-amber-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full gap-1">
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0 ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-amber-50 text-amber-900 border border-amber-200'
                        }`}
                      >
                        {sec.num}
                      </span>
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-xs leading-snug break-words">
                        {sec.label}
                      </div>
                      <div
                        className={`text-[10px] mt-0.5 truncate ${
                          isActive ? 'text-amber-100' : 'text-slate-500'
                        }`}
                      >
                        {sec.shortDesc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-amber-50/70 border border-amber-200">
              <div className="text-xs sm:text-sm font-extrabold text-slate-900 min-w-0 break-words">
                {currentTabIdx + 1} / 7 — {outputSections[currentTabIdx]?.label}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={currentTabIdx === 0}
                  onClick={() => setActiveReportTab(REPORT_TAB_ORDER[currentTabIdx - 1])}
                  className="h-8 px-2.5 bg-white border-slate-300 text-xs font-semibold"
                >
                  <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                  Prev
                </Button>
                <Button
                  size="sm"
                  disabled={currentTabIdx === REPORT_TAB_ORDER.length - 1}
                  onClick={() => setActiveReportTab(REPORT_TAB_ORDER[currentTabIdx + 1])}
                  className="h-8 px-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </div>
            </div>

            {activeReportTab === 'summary' && (
              <CapitalSummaryTab
                result={result}
                economics={effectiveEconomics}
                loanTenureYears={loanTenureYears}
                onTenureChange={setLoanTenureYears}
              />
            )}
            {activeReportTab === 'equipment' && (
              <EquipmentTab ventureName={result.ventureName} economics={effectiveEconomics} />
            )}
            {activeReportTab === 'economics' && (
              <EconomicsTab economics={effectiveEconomics} />
            )}
            {activeReportTab === 'schemes' && <SchemesTab result={result} />}
            {activeReportTab === 'swot' && <SwotTab result={result} />}
            {activeReportTab === 'timeline' && (
              <TimelineTab result={result} economics={effectiveEconomics} />
            )}
            {activeReportTab === 'simulator' && (
              <SimulatorTab
                economics={effectiveEconomics}
                onBackToSummary={() => setActiveReportTab('summary')}
              />
            )}
          </div>
        )}
      </div>

      {result && effectiveEconomics && submittedInput && (
        <PrintableDpr form={submittedInput} result={result} economics={effectiveEconomics} />
      )}

      <FloatingCopilot
        ventureContext={
          result && effectiveEconomics && submittedInput
            ? {
                ventureName: result.ventureName,
                location: submittedInput.location,
                areaType: submittedInput.areaType,
                entrepreneurCategory: submittedInput.entrepreneurCategory,
                capex: effectiveEconomics.capex,
                marginEquity: effectiveEconomics.marginEquity,
                loanAmount: effectiveEconomics.loanAmount,
                monthlyEmi: effectiveEconomics.monthlyEmi,
                monthlyRevenue: effectiveEconomics.monthlyRevenue,
                monthlyOpex: effectiveEconomics.monthlyOpex,
                netMonthlyProfit: effectiveEconomics.netMonthlyProfit,
                dscr: effectiveEconomics.dscr,
                dscrStatus: effectiveEconomics.dscrStatus,
                dailySalesTarget: effectiveEconomics.dailySalesTarget,
                dailyBreakEvenTarget: effectiveEconomics.dailyBreakEvenTarget,
                itemUnitName: effectiveEconomics.itemUnitName,
                topSchemeName: result.schemes[0]?.name,
                subsidyPercent: result.schemes[0]?.subsidyPercent,
                subsidyAmount: result.schemes[0]?.subsidyAmount,
              }
            : undefined
        }
      />
    </div>
  );
}

export default function AgentStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-slate-600">
          <div className="flex items-center space-x-3">
            <RefreshCw className="h-5 w-5 animate-spin text-amber-600" />
            <span>Loading Feasibility Studio...</span>
          </div>
        </div>
      }
    >
      <AgentStudioContent />
    </Suspense>
  );
}
