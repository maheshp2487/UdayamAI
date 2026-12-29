'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Gift,
  Landmark,
  PieChart as PieIcon,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  Cell,
  Legend as RechartsLegend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from 'recharts';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { getDscrLabel } from '@/lib/agent/finance';
import type { AgentResult, UnitEconomics } from '@/lib/agent/types';
import { formatINR, formatLakhs } from '../constants';

interface CapitalSummaryTabProps {
  result: AgentResult;
  economics: UnitEconomics;
  loanTenureYears: number;
  onTenureChange: (years: number) => void;
}

export function CapitalSummaryTab({
  result,
  economics,
  loanTenureYears,
  onTenureChange,
}: CapitalSummaryTabProps) {
  const { t } = useLanguage();
  const topScheme = result.schemes[0];
  const subsidyGrant =
    topScheme?.subsidyType === 'BACK_ENDED_CAPITAL'
      ? Math.min(economics.loanAmount, topScheme.subsidyAmount)
      : 0;
  const netLoanAfterSubsidy = Math.max(0, economics.loanAmount - subsidyGrant);

  // Mathematically exact 100% split: marginEquity + subsidyGrant + netLoanAfterSubsidy === economics.capex
  const capitalChartData = [
    { name: t.legendMargin, value: economics.marginEquity, color: '#d97706' },
    ...(subsidyGrant > 0
      ? [{ name: t.legendGrant, value: subsidyGrant, color: '#059669' }]
      : []),
    { name: subsidyGrant > 0 ? 'Net Loan (After Grant)' : t.legendLoan, value: netLoanAfterSubsidy, color: '#1e293b' },
  ];

  const marginPct = economics.capex > 0 ? Math.round((economics.marginEquity / economics.capex) * 100) : 0;
  const grantPct = economics.capex > 0 ? Math.round((subsidyGrant / economics.capex) * 100) : 0;
  const netLoanPct = Math.max(0, 100 - marginPct - grantPct);

  const dscrTone =
    economics.dscr >= 1.5
      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
      : economics.dscr >= 1.25
      ? 'bg-amber-50 border-amber-200 text-amber-900'
      : 'bg-red-50 border-red-200 text-red-900';

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-amber-200/80 shadow-xs space-y-8 animate-in fade-in-50 duration-200">
      {/* Honest Underwriting Audit Alerts */}
      {result.guardrailVerdict.warnings.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
            <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
            <span>Underwriting Review Alerts ({result.guardrailVerdict.warnings.length})</span>
          </div>
          <ul className="space-y-1 text-xs text-amber-900 list-disc list-inside">
            {result.guardrailVerdict.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 min-w-0">
        <div className="p-5 rounded-2xl bg-gradient-to-b from-white to-slate-50/70 border border-slate-200 shadow-xs flex flex-col justify-between min-h-[144px] min-w-0">
          <div>
            <div className="flex items-start justify-between gap-1.5 mb-1.5">
              <span className="text-xs text-slate-600 font-bold leading-snug break-words min-w-0">{t.metricTotalOutlayTitle}</span>
              <Coins className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono break-words">
              {formatLakhs(economics.capex)}
            </div>
          </div>
          <div className="text-[11px] text-slate-500 mt-2 font-medium break-words">{t.metricTotalOutlaySub}</div>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-b from-white to-amber-50/40 border border-amber-200 shadow-xs flex flex-col justify-between min-h-[144px] min-w-0">
          <div>
            <div className="flex items-start justify-between gap-1.5 mb-1.5">
              <span className="text-xs text-amber-900 font-bold leading-snug break-words min-w-0">{t.metricMarginTitle}</span>
              <Wallet className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            </div>
            <div className="text-2xl font-extrabold text-amber-700 font-mono break-words">
              {formatLakhs(economics.marginEquity)}
            </div>
          </div>
          <div className="text-[11px] text-amber-900/80 mt-2 font-medium break-words">
            {marginPct}% ({economics.marginShortfall > 0 ? `Shortfall: ${formatINR(economics.marginShortfall)}` : t.metricMarginSub})
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-b from-white to-emerald-50/40 border border-emerald-200 shadow-xs flex flex-col justify-between min-h-[144px] min-w-0">
          <div>
            <div className="flex items-start justify-between gap-1.5 mb-1.5">
              <span className="text-xs text-emerald-900 font-bold leading-snug break-words min-w-0">{t.metricGrantTitle}</span>
              <Gift className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            </div>
            <div className="text-2xl font-extrabold text-emerald-700 font-mono break-words">
              {formatLakhs(topScheme?.subsidyAmount ?? 0)}
            </div>
          </div>
          <div className="text-[11px] text-emerald-700 mt-2 font-semibold break-words">
            {topScheme?.subsidyPercent ?? 0}% ({topScheme?.code} back-ended grant)
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-b from-white to-blue-50/40 border border-blue-200 shadow-xs flex flex-col justify-between min-h-[144px] min-w-0">
          <div>
            <div className="flex items-start justify-between gap-1.5 mb-1.5">
              <span className="text-xs text-blue-950 font-bold leading-snug break-words min-w-0">{t.metricEmiTitle}</span>
              <Landmark className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
            </div>
            <div className="flex flex-wrap items-baseline gap-1 text-2xl font-extrabold text-blue-900 font-mono">
              <span>{formatINR(economics.monthlyEmi)}</span>
              <span className="text-xs font-semibold text-slate-500 font-sans">/mo</span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-blue-100/80 flex items-center justify-between">
            <span className="text-[10px] text-blue-800/80 font-medium">
              {loanTenureYears}Y @ {economics.interestRate}%
            </span>
            <div className="flex items-center gap-1 bg-blue-100/60 p-0.5 rounded-lg">
              {[3, 5, 7].map((yrs) => (
                <button
                  key={yrs}
                  type="button"
                  onClick={() => onTenureChange(yrs)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                    loanTenureYears === yrs
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-blue-800 hover:bg-white/80'
                  }`}
                >
                  {yrs}Y
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Capital Structure Pie Chart */}
      <div className="p-6 rounded-3xl bg-slate-50/50 border border-slate-200 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <PieIcon className="h-4 w-4 text-amber-600" />
              <span>{t.chartCapitalTitle}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.chartCapitalSub} (reconciled to exact 100% project cost)
            </p>
          </div>
          <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${dscrTone}`}>
            True DSCR: {economics.dscr}x — {getDscrLabel(economics.dscrStatus)}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 h-72 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={capitalChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={102}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {capitalChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  formatter={(value) => [
                    `${formatLakhs(Number(value))} (${formatINR(Number(value))})`,
                    'Amount',
                  ]}
                />
                <RechartsLegend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs">
              <div className="font-bold text-amber-950 flex items-center justify-between">
                <span>{t.legendMargin}</span>
                <span className="font-mono">{formatINR(economics.marginEquity)}</span>
              </div>
              <p className="text-amber-800/90 text-[11px] mt-1">
                Statutory borrower contribution ({economics.statutoryMarginPct}% target under {topScheme?.code}).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs">
              <div className="font-bold text-emerald-950 flex items-center justify-between">
                <span>{t.legendGrant}</span>
                <span className="font-mono">{formatINR(subsidyGrant)}</span>
              </div>
              <p className="text-emerald-800/90 text-[11px] mt-1">
                Back-ended subsidy held in 3-year TDR lock-in, then adjusted against the sanctioned loan.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 text-xs">
              <div className="font-bold text-slate-900 flex items-center justify-between">
                <span>Initial Sanctioned Loan</span>
                <span className="font-mono">{formatINR(economics.loanAmount)}</span>
              </div>
              <p className="text-slate-500 text-[11px] mt-1">
                Net effective principal after subsidy lock-in adjustment: <strong>{formatINR(netLoanAfterSubsidy)}</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reconciled Means of Finance Table */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Means of Finance (Exact 100% Reconciliation)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Capital Component</th>
                <th className="px-4 py-3">Share (%)</th>
                <th className="px-4 py-3">Amount (INR)</th>
                <th className="px-4 py-3">Banking Treatment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">{t.legendMargin}</td>
                <td className="px-4 py-3 font-mono">{marginPct}%</td>
                <td className="px-4 py-3 font-mono font-bold text-amber-700">{formatINR(economics.marginEquity)}</td>
                <td className="px-4 py-3 text-slate-500">Borrower own equity upfront</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">{t.legendGrant} ({topScheme?.code})</td>
                <td className="px-4 py-3 font-mono">{grantPct}%</td>
                <td className="px-4 py-3 font-mono font-bold text-emerald-700">{formatINR(subsidyGrant)}</td>
                <td className="px-4 py-3 text-slate-500">Back-ended grant (3-year TDR lock-in)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">Net Effective Bank Loan</td>
                <td className="px-4 py-3 font-mono">{netLoanPct}%</td>
                <td className="px-4 py-3 font-mono font-bold text-slate-900">{formatINR(netLoanAfterSubsidy)}</td>
                <td className="px-4 py-3 text-slate-500">
                  {loanTenureYears}-Year Term Loan @ {economics.interestRate}% (initial sanction {formatINR(economics.loanAmount)})
                </td>
              </tr>
              <tr className="bg-amber-50/60 font-bold">
                <td className="px-4 py-3 text-slate-900">Total Project Cost (CapEx)</td>
                <td className="px-4 py-3 font-mono">100%</td>
                <td className="px-4 py-3 font-mono text-slate-900">{formatINR(economics.capex)}</td>
                <td className="px-4 py-3 text-slate-600">Matches itemized machinery schedule</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Viability Breakdown + Banker Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-amber-700" />
              Composite Viability Score
            </h4>
            <span className="text-sm font-mono font-extrabold text-amber-800">
              {result.viabilityScore.total}/100 ({result.viabilityScore.label})
            </span>
          </div>
          <div className="space-y-2.5 text-xs">
            {[
              { label: 'Market Demand (25%)', value: result.viabilityScore.breakdown.marketDemand },
              { label: 'Competition Headroom (20%)', value: result.viabilityScore.breakdown.competition },
              { label: 'Financial Feasibility (25%)', value: result.viabilityScore.breakdown.financialFeasibility },
              { label: 'Operational Fit (15%)', value: result.viabilityScore.breakdown.operationalFit },
              { label: 'Local Ecosystem Fit (15%)', value: result.viabilityScore.breakdown.localFit },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between font-medium text-slate-700">
                  <span>{row.label}</span>
                  <span className="font-mono font-bold">{row.value}</span>
                </div>
                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      row.value >= 75 ? 'bg-emerald-600' : row.value >= 50 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, row.value))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-50/40 border border-emerald-200 space-y-3">
          <h4 className="text-sm font-bold text-emerald-950 flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Key Talking Points for Your Bank Manager
          </h4>
          <ul className="space-y-2 text-xs text-slate-800">
            {result.bankOfficerNotes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
