'use client';

import { CheckSquare } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import type { AgentResult, UnitEconomics } from '@/lib/agent/types';

interface TimelineTabProps {
  result: AgentResult;
  economics: UnitEconomics;
}

export function TimelineTab({ result, economics }: TimelineTabProps) {
  const { t } = useLanguage();

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-amber-200/80 shadow-xs space-y-8 animate-in fade-in-50 duration-200">
      <div className="border-b border-slate-200 pb-4">
        <div className="text-[11px] font-mono font-bold text-amber-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
          <CheckSquare className="h-3.5 w-3.5 text-amber-700" />
          <span>Timeline &amp; Return on Investment</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Launch Time, ROI &amp; Licensing Roadmap
        </h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-gradient-to-b from-white to-amber-50/40 border border-amber-200 shadow-xs">
          <div className="text-xs text-amber-900 font-bold mb-1">{t.setupTimeTitle}</div>
          <div className="text-2xl font-extrabold text-amber-700 font-mono">
            {result.timelineRoi.setupTimeDays} Days
          </div>
          <div className="text-[11px] text-amber-800/80 mt-1.5">{t.setupTimeSub}</div>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-b from-white to-slate-50/60 border border-slate-200 shadow-xs">
          <div className="text-xs text-slate-700 font-bold mb-1">{t.firstSaleTitle}</div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono">
            {result.timelineRoi.timeToFirstSaleDays} Days
          </div>
          <div className="text-[11px] text-slate-500 mt-1.5">{t.firstSaleSub}</div>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-b from-white to-emerald-50/40 border border-emerald-200 shadow-xs">
          <div className="text-xs text-emerald-900 font-bold mb-1">{t.roiAnnualTitle}</div>
          <div
            className={`text-2xl font-extrabold font-mono ${
              economics.annualRoiPercent >= 0 ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {economics.annualRoiPercent}% / yr
          </div>
          <div className="text-[11px] text-slate-600 mt-1.5">
            At {economics.tenureYears}Y tenure @ {economics.interestRate}%
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-b from-white to-slate-50/60 border border-slate-200 shadow-xs">
          <div className="text-xs text-slate-700 font-bold mb-1">{t.roiPaybackTitle}</div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono">
            {economics.paybackPeriodMonths !== null ? `${economics.paybackPeriodMonths} Mo` : 'N/A'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1.5">{t.roiPaybackSub}</div>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-slate-200">
        <h4 className="text-base font-extrabold text-slate-900">4-Phase Execution Roadmap</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {result.suggestedMilestones.map((m, idx) => (
            <div
              key={`${m.phase}-${idx}`}
              className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-2 hover:border-amber-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  {m.phase}
                </span>
                <span className="text-[11px] text-slate-500 font-semibold">
                  Stage {idx + 1} of {result.suggestedMilestones.length}
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">{m.title}</div>
              <p className="text-xs text-slate-600 leading-relaxed">{m.target}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-slate-200">
        <h4 className="text-base font-extrabold text-slate-900">Required Licenses &amp; Registrations</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">License Name</th>
                <th className="px-4 py-3">Issuing Authority</th>
                <th className="px-4 py-3">Est. Time</th>
                <th className="px-4 py-3">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {result.licenses.map((lic, idx) => (
                <tr key={`${lic.name}-${idx}`} className="hover:bg-amber-50/20">
                  <td className="px-4 py-3.5 font-bold text-slate-900">{lic.name}</td>
                  <td className="px-4 py-3.5 text-slate-500">{lic.authority}</td>
                  <td className="px-4 py-3.5 font-mono font-semibold">{lic.timelineDays} Days</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-md text-[11px] font-bold ${
                        lic.criticality.includes('Mandatory')
                          ? 'bg-red-50 text-red-800 border border-red-200'
                          : 'bg-amber-50 text-amber-900 border border-amber-200'
                      }`}
                    >
                      {lic.criticality}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
