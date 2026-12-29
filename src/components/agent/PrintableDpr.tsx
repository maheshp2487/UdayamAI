import { getDscrLabel } from '@/lib/agent/finance';
import type { AgentInput, AgentResult, UnitEconomics } from '@/lib/agent/types';
import { formatINR, formatLakhs } from './constants';

interface PrintableDprProps {
  form: AgentInput;
  result: AgentResult;
  economics: UnitEconomics;
}

/**
 * Full multi-section A4 bank-ready dossier rendered exclusively during printing / PDF export.
 */
export function PrintableDpr({ form, result, economics }: PrintableDprProps) {
  const topScheme = result.schemes[0];
  const subsidyGrant =
    topScheme?.subsidyType === 'BACK_ENDED_CAPITAL'
      ? Math.min(economics.loanAmount, topScheme.subsidyAmount)
      : 0;
  const netLoan = Math.max(0, economics.loanAmount - subsidyGrant);

  return (
    <div className="hidden print:block text-slate-900 space-y-6 text-xs">
      <div className="border-b-2 border-slate-900 pb-4">
        <div className="text-[10px] font-mono uppercase tracking-widest text-slate-500">
          UdayamAI — Detailed Project Report (DPR)
        </div>
        <h1 className="text-2xl font-extrabold mt-1">{result.ventureName}</h1>
        <p className="text-slate-600 mt-1">
          {form.location} • {form.areaType} • {form.premisesType} • {form.businessScale} •{' '}
          {form.entrepreneurCategory} Category
        </p>
        <p className="text-[10px] font-mono text-slate-400 mt-1">
          Prepared: {new Date(result.timestamp).toLocaleDateString('en-IN')}
        </p>
      </div>

      <section className="print-avoid-break space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider border-b border-slate-300 pb-1">
          1. Executive Summary
        </h2>
        <p className="leading-relaxed whitespace-pre-line">{result.executiveSummary}</p>
        {result.guardrailVerdict.warnings.length > 0 && (
          <div className="p-2.5 border border-amber-400 bg-amber-50 rounded">
            <strong>Underwriting Review Alerts:</strong>
            <ul className="list-disc list-inside mt-1">
              {result.guardrailVerdict.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="print-avoid-break space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider border-b border-slate-300 pb-1">
          2. Means of Finance &amp; Debt Servicing
        </h2>
        <table className="w-full border-collapse border border-slate-300 text-left">
          <thead className="bg-slate-100">
            <tr>
              <th className="border border-slate-300 px-2.5 py-1.5">Component</th>
              <th className="border border-slate-300 px-2.5 py-1.5 text-right">Amount</th>
              <th className="border border-slate-300 px-2.5 py-1.5">Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-slate-300 px-2.5 py-1.5">Total Project Cost (CapEx)</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right font-mono font-bold">
                {formatINR(economics.capex)}
              </td>
              <td className="border border-slate-300 px-2.5 py-1.5">{formatLakhs(economics.capex)}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-2.5 py-1.5">Borrower Own Margin</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right font-mono">
                {formatINR(economics.marginEquity)}
              </td>
              <td className="border border-slate-300 px-2.5 py-1.5">
                {economics.statutoryMarginPct}% statutory margin
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-2.5 py-1.5">
                Back-Ended Subsidy ({topScheme?.code})
              </td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right font-mono">
                {formatINR(subsidyGrant)}
              </td>
              <td className="border border-slate-300 px-2.5 py-1.5">
                {topScheme?.subsidyPercent}% (3-year TDR lock-in)
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-2.5 py-1.5">Net Effective Bank Loan</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right font-mono">
                {formatINR(netLoan)}
              </td>
              <td className="border border-slate-300 px-2.5 py-1.5">
                Initial sanction {formatINR(economics.loanAmount)} ({economics.tenureYears}Y @{' '}
                {economics.interestRate}%)
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-2.5 py-1.5">Monthly EMI / True DSCR</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right font-mono">
                {formatINR(economics.monthlyEmi)} / {economics.dscr}x
              </td>
              <td className="border border-slate-300 px-2.5 py-1.5">
                {getDscrLabel(economics.dscrStatus)}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="print-avoid-break space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider border-b border-slate-300 pb-1">
          3. Machinery &amp; Equipment Schedule
        </h2>
        <table className="w-full border-collapse border border-slate-300 text-left">
          <thead className="bg-slate-100">
            <tr>
              <th className="border border-slate-300 px-2.5 py-1.5">#</th>
              <th className="border border-slate-300 px-2.5 py-1.5">Item</th>
              <th className="border border-slate-300 px-2.5 py-1.5">Specification</th>
              <th className="border border-slate-300 px-2.5 py-1.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {economics.capexBreakdown.map((c, idx) => (
              <tr key={idx}>
                <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{idx + 1}</td>
                <td className="border border-slate-300 px-2.5 py-1.5 font-semibold">{c.item}</td>
                <td className="border border-slate-300 px-2.5 py-1.5">{c.specification}</td>
                <td className="border border-slate-300 px-2.5 py-1.5 text-right font-mono">
                  {formatINR(c.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="print-avoid-break space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider border-b border-slate-300 pb-1">
          4. Monthly Unit Economics &amp; Operating Profit
        </h2>
        <p>
          Unit: <strong>{economics.itemUnitName}</strong> | Selling Price: ₹{economics.unitPrice} |
          Variable Cost: ₹{economics.unitCost} | Planned Sales: {economics.dailySalesTarget}/day ×{' '}
          {economics.operatingDaysPerMonth} days | Break-Even:{' '}
          {economics.dailyBreakEvenTarget ?? 'Infeasible'}/day
        </p>
        <p>
          Monthly Revenue: <strong>{formatINR(economics.monthlyRevenue)}</strong> | Total OpEx:{' '}
          <strong>{formatINR(economics.monthlyOpex)}</strong> (Fixed {formatINR(economics.fixedOpex)}{' '}
          + Variable {formatINR(economics.variableOpex)}) | EMI:{' '}
          <strong>{formatINR(economics.monthlyEmi)}</strong> | Net Monthly Profit:{' '}
          <strong>{formatINR(economics.netMonthlyProfit)}</strong> | Annual ROI:{' '}
          <strong>{economics.annualRoiPercent}%</strong>
        </p>
      </section>

      <section className="print-avoid-break space-y-2 print-page-break">
        <h2 className="text-sm font-bold uppercase tracking-wider border-b border-slate-300 pb-1">
          5. Market Reach, SWOT &amp; Risks
        </h2>
        <p>
          <strong>Target Audience:</strong> {result.market.targetAudience}
        </p>
        <p>
          <strong>Market Reach:</strong> {result.market.marketReach.immediateRadiusKm}–
          {result.market.marketReach.extendedRadiusKm} km ({result.market.marketReach.estimatedHouseholds}
          ) | Competition: {result.market.competitiveSaturation}
        </p>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="p-2.5 border border-slate-300 rounded">
            <strong>Strengths</strong>
            <ul className="list-disc list-inside mt-1">
              {result.swot.strengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="p-2.5 border border-slate-300 rounded">
            <strong>Weaknesses</strong>
            <ul className="list-disc list-inside mt-1">
              {result.swot.weaknesses.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="p-2.5 border border-slate-300 rounded">
            <strong>Opportunities</strong>
            <ul className="list-disc list-inside mt-1">
              {result.swot.opportunities.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="p-2.5 border border-slate-300 rounded">
            <strong>Threats</strong>
            <ul className="list-disc list-inside mt-1">
              {result.swot.threats.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="print-avoid-break space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider border-b border-slate-300 pb-1">
          6. Statutory Licenses &amp; Launch Milestones
        </h2>
        <ul className="list-disc list-inside space-y-1">
          {result.licenses.map((l, i) => (
            <li key={i}>
              <strong>{l.name}</strong> — {l.authority} ({l.timelineDays} days, {l.criticality})
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-2 pt-2">
          {result.suggestedMilestones.map((m, i) => (
            <div key={i} className="p-2 border border-slate-300 rounded">
              <strong>
                {m.phase}: {m.title}
              </strong>
              <p className="mt-0.5">{m.target}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="text-[10px] text-slate-500 border-t border-slate-300 pt-2">
        Advisory Disclaimer: Project figures are AI-generated indicative estimates paired with deterministic financial math. Submit formal vendor GST quotations and verify scheme terms with your lending bank branch.
      </p>
    </div>
  );
}
