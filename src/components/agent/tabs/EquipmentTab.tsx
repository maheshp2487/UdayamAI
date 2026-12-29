'use client';

import { Info } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import type { UnitEconomics } from '@/lib/agent/types';
import { formatINR, formatLakhs } from '../constants';

interface EquipmentTabProps {
  ventureName: string;
  economics: UnitEconomics;
}

export function EquipmentTab({ ventureName, economics }: EquipmentTabProps) {
  const { t } = useLanguage();

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-amber-200/80 shadow-xs space-y-6 animate-in fade-in-50 duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{t.tabEquipment}</h3>
          <p className="text-xs text-slate-500 mt-1">
            Itemized commercial machinery &amp; setup estimates generated for &ldquo;{ventureName}&rdquo;
          </p>
        </div>
        <span className="text-xs font-mono font-bold text-amber-900 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200 self-start sm:self-auto">
          Total CapEx: {formatLakhs(economics.capex)}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Equipment / Setup Item</th>
              <th className="px-4 py-3">Specification / Capacity</th>
              <th className="px-4 py-3 text-right">Estimated Cost (INR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {economics.capexBreakdown.map((item, idx) => (
              <tr key={`${item.item}-${idx}`} className="hover:bg-amber-50/20">
                <td className="px-4 py-3.5 font-mono text-slate-400">{idx + 1}</td>
                <td className="px-4 py-3.5 font-bold text-slate-900">{item.item}</td>
                <td className="px-4 py-3.5 text-slate-600">{item.specification}</td>
                <td className="px-4 py-3.5 font-mono font-bold text-slate-900 text-right">
                  {formatINR(item.amount)}
                </td>
              </tr>
            ))}
            <tr className="bg-amber-50/60 font-bold">
              <td className="px-4 py-3.5" colSpan={3}>
                Total Reconciled Project Cost (CapEx)
              </td>
              <td className="px-4 py-3.5 font-mono text-right text-slate-900">
                {formatINR(economics.capex)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
        <strong className="text-slate-900">Per-Unit Raw Material Basis:</strong>{' '}
        {economics.rawMaterialNotes}
      </div>

      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 flex items-start space-x-2.5">
        <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Bank Submission Checklist:</strong> These are AI-assisted indicative market estimates. Before loan sanction, collect formal GST proforma quotations from 1–2 local suppliers matching these specifications.
        </p>
      </div>
    </div>
  );
}
