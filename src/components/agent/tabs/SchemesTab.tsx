'use client';

import { useState } from 'react';
import { CheckCircle2, AlertTriangle, ChevronDown, ChevronUp, Landmark } from 'lucide-react';
import type { AgentResult } from '@/lib/agent/types';
import { formatINR, formatLakhs } from '../constants';

interface SchemesTabProps {
  result: AgentResult;
}

export function SchemesTab({ result }: SchemesTabProps) {
  const [showSchedule, setShowSchedule] = useState(false);
  const ps = result.concessionalPlan;

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-amber-200/80 shadow-xs space-y-8 animate-in fade-in-50 duration-200">
      <div className="border-b border-slate-200 pb-3">
        <h3 className="text-lg font-bold text-slate-900">Matched Government Schemes &amp; Subsidies</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Calculated from statutory PMEGP, PM SVANidhi, MUDRA, and CGTMSE rules for your category &amp; location
        </p>
      </div>

      <div className="space-y-4">
        {result.schemes.map((scheme) => (
          <div
            key={scheme.code}
            className={`p-5 sm:p-6 rounded-2xl border-2 transition-all ${
              scheme.eligibilityVerdict === 'HIGHLY_RECOMMENDED'
                ? 'bg-emerald-50/40 border-emerald-300 shadow-sm'
                : 'bg-white border-slate-200 shadow-2xs'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-200/80">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-extrabold text-base text-slate-900">{scheme.name}</span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-semibold">
                  {scheme.interestRate}
                </span>
              </div>
              {scheme.subsidyPercent > 0 && (
                <span className="text-xs font-bold font-mono px-3 py-1 rounded-lg bg-emerald-100 text-emerald-900 border border-emerald-300 shrink-0 self-start sm:self-auto">
                  {scheme.subsidyPercent}% {scheme.subsidyType === 'INTEREST_SUBSIDY' ? 'Interest Subsidy' : 'Back-Ended Grant'}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-700 mb-4 leading-relaxed">{scheme.keyReason}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono bg-white p-4 rounded-xl border border-slate-200 mb-4">
              <div>
                <div className="text-[10px] font-sans text-slate-500">Initial Bank Loan</div>
                <strong className="text-slate-900">{formatLakhs(scheme.eligibleLoan)}</strong>
              </div>
              <div>
                <div className="text-[10px] font-sans text-slate-500">Own Margin</div>
                <strong className="text-amber-700">{formatLakhs(scheme.marginRequired)}</strong>
              </div>
              <div>
                <div className="text-[10px] font-sans text-slate-500">Subsidy Estimate</div>
                <strong className="text-emerald-700">{formatLakhs(scheme.subsidyAmount)}</strong>
              </div>
              <div>
                <div className="text-[10px] font-sans text-slate-500">Net Effective Loan</div>
                <strong className="text-slate-900">
                  {formatLakhs(scheme.netEffectiveLoanAfterSubsidy)}
                </strong>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-900 mb-2">Required Documents:</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                {scheme.documentsRequired.map((doc, i) => (
                  <div key={`${scheme.code}-${i}`} className="flex items-center space-x-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{doc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Canonical 10/90 Concessional Loan & Quarterly Amortization */}
      <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Landmark className="h-4 w-4 text-amber-700" />
              Concessional 10/90 Auto-Routing Comparison
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Based on your available margin of {formatINR(ps.availableMargin)} treated strictly as a 10% contribution
            </p>
          </div>
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-white border border-slate-300 text-slate-800 self-start sm:self-auto">
            {ps.schemeName}
          </span>
        </div>

        {ps.warningMessage && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
            <span>{ps.warningMessage}</span>
          </div>
        )}

        {!ps.outOfRange && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <div className="text-[10px] font-sans text-slate-500">100% Project Cost</div>
                <strong className="text-slate-900">{formatINR(ps.projectCost)}</strong>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <div className="text-[10px] font-sans text-slate-500">Effective 90% Loan</div>
                <strong className="text-slate-900">{formatINR(ps.effectiveLoan)}</strong>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <div className="text-[10px] font-sans text-slate-500">Rate / Tenure / Moratorium</div>
                <strong className="text-slate-900">
                  {ps.interestRate}% / {ps.tenureMonths / 12}Y / {ps.moratoriumMonths}m
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <div className="text-[10px] font-sans text-slate-500">Quarterly EMI</div>
                <strong className="text-amber-700">{formatINR(ps.quarterlyPayment)}/qtr</strong>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSchedule(!showSchedule)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-900 cursor-pointer"
            >
              {showSchedule ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              {showSchedule ? 'Hide' : 'View'} Quarterly Amortization &amp; Moratorium Schedule ({ps.amortizationSchedule.length} quarters)
            </button>

            {showSchedule && (
              <div className="overflow-x-auto max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-xs text-left font-mono">
                  <thead className="sticky top-0 bg-slate-100 text-slate-700 font-sans font-semibold border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2">Qtr</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2 text-right">Payment</th>
                      <th className="px-3 py-2 text-right">Principal</th>
                      <th className="px-3 py-2 text-right">Interest</th>
                      <th className="px-3 py-2 text-right">Closing Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ps.amortizationSchedule.map((row) => (
                      <tr key={row.quarter} className={row.isMoratorium ? 'bg-amber-50/40' : ''}>
                        <td className="px-3 py-2">Q{row.quarter}</td>
                        <td className="px-3 py-2 font-sans text-[11px]">
                          {row.isMoratorium ? 'Moratorium' : 'Repayment'}
                        </td>
                        <td className="px-3 py-2 text-right">{formatINR(row.payment)}</td>
                        <td className="px-3 py-2 text-right">{formatINR(row.principal)}</td>
                        <td className="px-3 py-2 text-right">{formatINR(row.interest)}</td>
                        <td className="px-3 py-2 text-right">{formatINR(row.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
