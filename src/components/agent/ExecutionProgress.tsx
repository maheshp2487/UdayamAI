'use client';

import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import type { AgentStep } from '@/lib/agent/types';

interface ExecutionProgressProps {
  idea: string;
  location: string;
  steps: AgentStep[];
}

export function ExecutionProgress({ idea, location, steps }: ExecutionProgressProps) {
  const { t } = useLanguage();

  const defaultLabels = [
    t.stage1,
    t.stage2,
    t.stage3,
    t.stage4,
    t.stage5,
  ];

  const rows: AgentStep[] =
    steps.length > 0
      ? [
          ...steps,
          ...defaultLabels.slice(steps.length).map((title, idx) => ({
            id: `pending-${idx}`,
            title,
            tool: 'STRATEGY_SYNTHESIS' as const,
            status: 'pending' as const,
            thought: '',
          })),
        ]
      : defaultLabels.map((title, idx) => ({
          id: `init-${idx}`,
          title,
          tool: 'MARKET_ANALYSIS' as const,
          status: idx === 0 ? ('running' as const) : ('pending' as const),
          thought: '',
        }));

  return (
    <div className="max-w-2xl mx-auto py-12 text-center space-y-6">
      <div className="h-16 w-16 mx-auto rounded-full bg-amber-50 border border-amber-300 flex items-center justify-center text-amber-600">
        <RefreshCw className="h-8 w-8 animate-spin" />
      </div>

      <div className="space-y-1 px-2">
        <h2 className="text-xl font-bold text-slate-900 break-words">
          {t.underwritingTitle(idea)}
        </h2>
        <p className="text-xs text-slate-500 break-words">{t.underwritingSub(location)}</p>
      </div>

      <div className="p-5 rounded-2xl bg-white border border-amber-200 shadow-xs text-left space-y-4">
        {rows.map((step) => (
          <div key={step.id} className="flex items-start space-x-3 text-xs min-w-0">
            {step.status === 'completed' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : step.status === 'running' ? (
              <RefreshCw className="h-4 w-4 text-amber-600 animate-spin shrink-0 mt-0.5" />
            ) : step.status === 'error' ? (
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
            ) : (
              <div className="h-4 w-4 rounded-full border border-slate-300 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0 space-y-0.5">
              <div
                className={`break-words ${
                  step.status === 'completed'
                    ? 'text-slate-900 font-semibold'
                    : step.status === 'running'
                    ? 'text-amber-900 font-bold'
                    : 'text-slate-400'
                }`}
              >
                {step.title}
              </div>
              {step.status === 'running' && step.thought && (
                <p className="text-[11px] text-amber-800/90 leading-snug break-words">
                  {step.thought}
                </p>
              )}
              {step.status === 'completed' && step.outputSummary && (
                <p className="text-[11px] text-emerald-800 leading-snug break-words">
                  {step.outputSummary}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
