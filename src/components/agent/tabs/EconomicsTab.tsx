'use client';

import { BarChart3 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import type { UnitEconomics } from '@/lib/agent/types';
import { formatINR } from '../constants';

interface EconomicsTabProps {
  economics: UnitEconomics;
}

export function EconomicsTab({ economics }: EconomicsTabProps) {
  const { language, t } = useLanguage();

  const cashflowData = [
    {
      name: language === 'hi' ? 'बिक्री' : language === 'ta' ? 'வரவு' : 'Revenue',
      amount: economics.monthlyRevenue,
      fill: '#2563eb',
    },
    {
      name: language === 'hi' ? 'माल' : language === 'ta' ? 'பொருள்' : 'Inputs',
      amount: economics.variableOpex,
      fill: '#f59e0b',
    },
    {
      name: language === 'hi' ? 'खर्च' : language === 'ta' ? 'செலவு' : 'Fixed',
      amount: economics.fixedOpex,
      fill: '#64748b',
    },
    {
      name: language === 'hi' ? 'किश्त' : language === 'ta' ? 'EMI' : 'EMI',
      amount: economics.monthlyEmi,
      fill: '#7c3aed',
    },
    {
      name: language === 'hi' ? 'लाभ' : language === 'ta' ? 'லாபம்' : 'Profit',
      amount: Math.max(0, economics.netMonthlyProfit),
      fill: economics.netMonthlyProfit >= 0 ? '#059669' : '#dc2626',
    },
  ];

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-amber-200/80 shadow-xs space-y-8 animate-in fade-in-50 duration-200">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-gradient-to-b from-white to-slate-50/60 border border-slate-200 shadow-xs">
          <div className="text-xs text-slate-500 mb-1 font-semibold">{t.unitPriceLabel}</div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            ₹{economics.unitPrice}
            <span className="text-xs font-normal text-slate-500 font-sans">
              {' '}/ {economics.itemUnitName}
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1.5 font-medium">
            {t.rawMaterialCostLabel}: ₹{economics.unitCost} ({economics.grossMarginPercent}% gross margin)
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-b from-white to-amber-50/40 border border-amber-200 shadow-xs">
          <div className="text-xs text-amber-900 font-bold mb-1">{t.dailyTargetLabel}</div>
          <div className="text-2xl font-bold text-amber-700 font-mono">
            {economics.dailySalesTarget}
            <span className="text-xs font-normal text-slate-500 font-sans"> / day</span>
          </div>
          <div className="text-xs text-slate-500 mt-1.5 font-medium">
            {economics.operatingDaysPerMonth} days/mo → {formatINR(economics.monthlyRevenue)}/mo
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-b from-white to-emerald-50/40 border border-emerald-200 shadow-xs">
          <div className="text-xs text-emerald-900 font-bold mb-1">{t.dailyBreakEvenLabel}</div>
          <div className="text-2xl font-bold text-emerald-700 font-mono">
            {economics.dailyBreakEvenTarget !== null ? (
              <>
                {economics.dailyBreakEvenTarget}
                <span className="text-xs font-normal text-slate-500 font-sans"> / day</span>
              </>
            ) : (
              <span className="text-red-700">Infeasible</span>
            )}
          </div>
          <div className="text-xs text-emerald-700 mt-1.5 font-medium">
            {economics.dailyBreakEvenTarget !== null
              ? t.breakEvenExplanation(economics.dailyBreakEvenTarget)
              : 'Selling price must exceed unit variable cost.'}
          </div>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-50/50 border border-slate-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-amber-600" />
              <span>{t.chartCashflowTitle}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.chartCashflowSub}</p>
          </div>
          <span
            className={`text-xs font-mono font-bold px-3 py-1 rounded-full border self-start sm:self-auto ${
              economics.netMonthlyProfit >= 0
                ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                : 'text-red-800 bg-red-50 border-red-200'
            }`}
          >
            Net Profit: {economics.netMonthlyProfit >= 0 ? '+' : ''}
            {formatINR(economics.netMonthlyProfit)}/mo ({economics.netMarginPercent}%)
          </span>
        </div>

        <div className="h-72 sm:h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cashflowData} margin={{ top: 15, right: 15, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} interval={0} height={36} />
              <YAxis
                tick={{ fontSize: 11, fill: '#475569' }}
                tickFormatter={(val) => `₹${Math.round(Number(val) / 1000)}k`}
              />
              <RechartsTooltip
                formatter={(val) => [formatINR(Number(val)), 'Monthly Amount']}
              />
              <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                {cashflowData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-white border border-slate-200 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">
          Monthly Operating Expenses &amp; Debt Service ({formatINR(economics.monthlyOpex + economics.monthlyEmi)}/mo)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {economics.opexBreakdown.map((opex, idx) => (
            <div
              key={`${opex.item}-${idx}`}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs gap-3"
            >
              <span className="text-slate-700 font-medium">{opex.item}</span>
              <span className="font-mono font-bold text-slate-900 shrink-0">
                {formatINR(opex.amount)}/mo
              </span>
            </div>
          ))}
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex justify-between items-center text-xs sm:col-span-2">
            <span className="text-amber-950 font-bold">
              Monthly Bank Loan EMI ({economics.tenureYears} yrs @ {economics.interestRate}%)
            </span>
            <span className="font-mono font-bold text-amber-950">
              {formatINR(economics.monthlyEmi)}/mo
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
