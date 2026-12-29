import { generateStructuredJson } from '@/lib/ai/client';
import { FinancialCalculator } from '@/lib/financial/financial-plan';
import {
  MarketAnalysisSchema,
  StrategySynthesisSchema,
  TechnicalEstimateSchema,
  type AgentInput,
  type AgentResult,
  type AgentStep,
  type AgentStreamEvent,
} from './types';
import {
  computeFinancialEngine,
  computeViabilityScore,
  matchSchemes,
  runGuardrailAudit,
} from './tools';

function languageLabel(lang: AgentInput['language']): string {
  if (lang === 'hi') return 'Simple everyday Hindi (हिन्दी, Devanagari script)';
  if (lang === 'ta') return 'Simple everyday Tamil (தமிழ், Tamil script)';
  return 'Clear, plain, professional English';
}

export async function runVentureAgent(
  input: AgentInput,
  onEvent?: (event: AgentStreamEvent) => void
): Promise<AgentResult> {
  const steps: AgentStep[] = [];
  const langDesc = languageLabel(input.language);
  const displayName = input.businessName?.trim() || input.idea.trim();

  const emitStepStart = (step: AgentStep) => {
    steps.push(step);
    onEvent?.({ type: 'step_start', step: { ...step } });
  };

  const emitStepComplete = (
    step: AgentStep,
    updates: Partial<Pick<AgentStep, 'outputSummary'>>
  ) => {
    step.status = 'completed';
    Object.assign(step, updates);
    onEvent?.({ type: 'step_complete', step: { ...step } });
  };

  // ──────────────────────────────────────────────────────────────
  // Agent 1: Hyper-Local Market & Catchment Intelligence Agent
  // ──────────────────────────────────────────────────────────────
  const step1: AgentStep = {
    id: 'step-1',
    title: 'Market Catchment & Demand Intelligence Agent',
    tool: 'MARKET_ANALYSIS',
    status: 'running',
    thought: `Evaluating local demand, customer radius, competition, and pricing power for "${input.idea}" in ${input.location}...`,
  };
  emitStepStart(step1);

  const marketCall = await generateStructuredJson({
    systemInstruction: `You are Agent 1 (Hyper-Local Market Intelligence Specialist) for UdayamAI, an Indian MSME credit advisory platform.
Analyze the specific proposed business strictly for the given Indian district/state, rural/urban setting, premises, and scale.
Never return generic boilerplate. Every sentence must name specifics relevant to the exact business and location.
Write descriptive prose fields in ${langDesc}. Keep enum keys exact English strings ("Low" | "Moderate" | "High").`,
    prompt: `Analyze this proposed grassroots enterprise:
- Business Idea: "${input.idea}"
- Location: "${input.location}" (${input.areaType})
- Premises Type: "${input.premisesType}"
- Planned Scale: "${input.businessScale}"
- Available Personal Savings (Margin): ₹${input.budget.toLocaleString('en-IN')}
- Entrepreneur Category: ${input.entrepreneurCategory}
- Experience Level: ${input.experienceLevel}

Return strict JSON matching this exact schema (do NOT invent a fictional business name):
{
  "sectorCategory": "e.g. Food & Beverages, Dairy & Livestock, Textiles, Manufacturing, Services",
  "targetAudience": "Specific local buyer segments",
  "marketReach": {
    "immediateRadiusKm": number (1-25),
    "extendedRadiusKm": number (2-60),
    "estimatedHouseholds": "Realistic catchment estimate e.g. '4,500–7,000 households & daily commuters'",
    "distributionChannels": ["channel 1", "channel 2", "channel 3"]
  },
  "demandDrivers": ["specific driver 1", "specific driver 2", "specific driver 3"],
  "competitiveSaturation": "Low" | "Moderate" | "High",
  "competitorInsights": "Realistic assessment of existing local competitors and gaps",
  "regionalAdvantage": "Specific supply chain, climate, transport, or cultural advantage of the location",
  "pricingStrategy": {
    "suggestedRange": "e.g. '₹40 – ₹120 per order'",
    "entryPrice": "e.g. '₹40'",
    "premiumPrice": "e.g. '₹120'",
    "reasoning": "Why this pricing fits local purchasing power"
  },
  "criticalRisks": ["risk 1", "risk 2", "risk 3"],
  "mitigationStrategies": ["mitigation 1", "mitigation 2", "mitigation 3"],
  "viabilityBreakdown": {
    "marketDemand": number (0-100 honest score),
    "competition": number (0-100 higher means LESS saturated/better opportunity),
    "operationalFit": number (0-100 honest fit given experience & premises),
    "localFit": number (0-100 honest fit for this location)
  }
}`,
    schema: MarketAnalysisSchema,
    temperature: 0.3,
    maxOutputTokens: 2500,
  });

  const marketData = marketCall.data;
  emitStepComplete(step1, {
    outputSummary: `${marketData.sectorCategory} • ${marketData.competitiveSaturation} competition • ${marketData.marketReach.immediateRadiusKm}–${marketData.marketReach.extendedRadiusKm} km reach`,
  });

  // ──────────────────────────────────────────────────────────────
  // Agent 2: Technical Equipment, OpEx & Licensing Agent
  // ──────────────────────────────────────────────────────────────
  const step2: AgentStep = {
    id: 'step-2',
    title: 'Machinery, Unit Economics & Licensing Agent',
    tool: 'UNIT_ECONOMICS',
    status: 'running',
    thought: `Estimating itemized commercial equipment quotes, unit pricing, monthly fixed overheads, and statutory licenses for "${displayName}"...`,
  };
  emitStepStart(step2);

  const isSpecial = input.entrepreneurCategory !== 'General';
  const marginPct = isSpecial ? 0.05 : 0.1;
  const maxSuggestedCapex = Math.round(input.budget / marginPct);
  const scaleGuidance =
    input.businessScale === 'Micro / Mobile Kiosk'
      ? `Target realistic total CapEx between ₹60,000 and ₹${Math.min(350_000, Math.max(120_000, maxSuggestedCapex)).toLocaleString('en-IN')}.`
      : input.businessScale === 'Expanded Facility / Production Plant'
      ? `Target realistic total CapEx between ₹4,50,000 and ₹${Math.min(3_500_000, Math.max(600_000, maxSuggestedCapex)).toLocaleString('en-IN')}.`
      : `Target realistic total CapEx between ₹1,50,000 and ₹${Math.min(1_200_000, Math.max(250_000, maxSuggestedCapex)).toLocaleString('en-IN')}.`;

  const techCall = await generateStructuredJson({
    systemInstruction: `You are Agent 2 (Technical Project Engineer & MSME Cost Estimator) for Indian banks (SBI, Mudra, PMEGP).
Estimate realistic Indian market prices (INR) for the exact machinery, tools, fixtures, unit selling price, variable unit raw-material cost, daily sales volume, monthly FIXED operating expenses, and mandatory Indian licenses.
CRITICAL ACCOUNTING RULE: Do NOT include raw materials or per-unit consumables inside "opexFixedBreakdown" — only fixed monthly overheads (rent, base wages, base power/water/telecom, routine maintenance). Note that if premisesType is "Owned Land / House Front", monthly rent should be 0 (omit rent line).
Write descriptive prose fields in ${langDesc}. Keep license criticality enum values exact English strings.`,
    prompt: `Prepare the technical cost & licensing schedule for:
- Business Title: "${displayName}"
- Business Idea: "${input.idea}"
- Location: "${input.location}" (${input.areaType})
- Premises: "${input.premisesType}"
- Scale: "${input.businessScale}"
- Available Personal Savings (Margin): ₹${input.budget.toLocaleString('en-IN')} (statutory margin ${isSpecial ? '5%' : '10%'})
- Pricing Context from Market Agent: ${marketData.pricingStrategy.suggestedRange} (${marketData.pricingStrategy.reasoning})
- Capital Calibration: ${scaleGuidance}

Ensure unitSellingPrice is strictly realistic and covers unitVariableCost + fixed overheads at conservative, bank-underwriter daily volume.
REALISM CHECK: A realistic small micro-enterprise typically achieves monthly revenue of roughly 0.25x to 1.2x of total CapEx and a steady-state DSCR between 1.3x and 4.5x. Avoid overly optimistic unit volumes; include owner/operator labor or realistic helper wages, electricity, and commercial rent (when rented).
Return strict JSON matching this exact schema:
{
  "itemUnitName": "Single revenue unit (e.g. 'Plate of Masala Dosa', 'Litre of A2 Milk', 'Stitched Garment', 'Repair Job')",
  "unitSellingPrice": number (INR retail price per single unit),
  "unitVariableCost": number (INR direct raw materials + packaging per single unit),
  "estimatedDailyUnits": integer (realistic average daily units sold once stabilized),
  "operatingDaysPerMonth": integer (typically 25 to 28),
  "setupTimeDays": integer (realistic procurement & fit-out days),
  "timeToFirstSaleDays": integer (>= setupTimeDays),
  "capexBreakdown": [
    { "item": "Specific machine/asset", "specification": "Capacity / grade / model spec", "amount": number in INR }
  ] (4 to 8 realistic items summing to the target project cost),
  "opexFixedBreakdown": [
    { "item": "Fixed monthly expense (excluding raw materials)", "amount": number in INR }
  ] (2 to 6 items),
  "rawMaterialNotes": "Concise note listing what comprises unitVariableCost",
  "licenses": [
    {
      "name": "Exact Indian registration/license name",
      "authority": "Issuing authority",
      "timelineDays": integer,
      "criticality": "Mandatory before opening" | "Within 30 days of launch" | "Recommended for scaling"
    }
  ] (3 to 6 relevant licenses)
}`,
    schema: TechnicalEstimateSchema,
    temperature: 0.2,
    maxOutputTokens: 2500,
  });

  const technicalData = techCall.data;
  emitStepComplete(step2, {
    outputSummary: `${technicalData.capexBreakdown.length} equipment quotes • ₹${technicalData.unitSellingPrice}/${technicalData.itemUnitName} • ${technicalData.licenses.length} licenses`,
  });

  // ──────────────────────────────────────────────────────────────
  // Deterministic Step 3: Financial Structuring & Concessional Engine
  // ──────────────────────────────────────────────────────────────
  const step3: AgentStep = {
    id: 'step-3',
    title: 'Deterministic Financial & Scheme Structuring Engine',
    tool: 'FINANCIAL_ENGINE',
    status: 'running',
    thought: 'Reconciling CapEx, statutory margin, bank loan EMI, DSCR, break-even volume, PMEGP/Mudra/SVANidhi/CGTMSE routing, and 10/90 concessional schedule...',
  };
  emitStepStart(step3);

  const economics = computeFinancialEngine(input, technicalData, {
    tenureYears: 5,
    interestRate: 9.5,
  });
  const schemes = matchSchemes(input, economics.capex);
  const concessionalPlan = FinancialCalculator.calculateConcessionalPlan(input.budget);
  const topScheme = schemes[0];

  emitStepComplete(step3, {
    outputSummary: `CapEx ₹${(economics.capex / 100_000).toFixed(2)}L • True DSCR ${economics.dscr}x (${economics.dscrStatus}) • ${topScheme.code} ${topScheme.subsidyPercent}%`,
  });

  // ──────────────────────────────────────────────────────────────
  // Deterministic Step 4: Guardrail & Solvency Audit
  // ──────────────────────────────────────────────────────────────
  const step4: AgentStep = {
    id: 'step-4',
    title: 'Bank Underwriting Guardrail & Consistency Audit',
    tool: 'GUARDRAIL_VALIDATION',
    status: 'running',
    thought: 'Auditing Means of Finance balance (100%), margin adequacy, gross contribution, and true DSCR threshold (≥ 1.25x)...',
  };
  emitStepStart(step4);

  const viabilityScore = computeViabilityScore(marketData, economics);
  const { risks, verdict } = runGuardrailAudit(economics, marketData, technicalData, viabilityScore);

  const setupDays = technicalData.setupTimeDays;
  const firstSaleDays = Math.max(technicalData.timeToFirstSaleDays, setupDays);
  const operationalBreakEvenDays =
    economics.dailyBreakEvenTarget !== null && economics.dailySalesTarget > 0
      ? Math.max(
          firstSaleDays + 7,
          Math.round(
            firstSaleDays +
              30 * Math.min(3, economics.dailyBreakEvenTarget / economics.dailySalesTarget)
          )
        )
      : null;

  emitStepComplete(step4, {
    outputSummary: verdict.passed
      ? `All underwriting guardrails passed (DSCR ${economics.dscr}x, 0 margin shortfall).`
      : `${verdict.warnings.length} underwriting alert(s) flagged transparently for borrower review.`,
  });

  // ──────────────────────────────────────────────────────────────
  // Agent 3: Executive Synthesis, SWOT & 90-Day Roadmap Agent
  // ──────────────────────────────────────────────────────────────
  const step5: AgentStep = {
    id: 'step-5',
    title: 'Strategy, SWOT & Bank-Ready DPR Synthesis Agent',
    tool: 'STRATEGY_SYNTHESIS',
    status: 'running',
    thought: 'Synthesizing plain-language executive summary, trade-specific SWOT analysis, 4-phase launch milestones, and branch interview guidance from verified figures...',
  };
  emitStepStart(step5);

  const synthCall = await generateStructuredJson({
    systemInstruction: `You are Agent 3 (Senior MSME Credit Underwriter & Strategy Communicator) for UdayamAI.
Synthesize the verified financial figures, market insights, and underwriting audit into a crystal-clear, honest, bank-ready executive summary, SWOT analysis, 4-phase roadmap, and loan-officer interview talking points.
STRICT ACCURACY RULE: Never invent or alter any ₹ amount, percentage, DSCR, EMI, or license. Quote the EXACT verified numbers provided below. If the audit flagged warnings (e.g., DSCR < 1.25x or margin shortfall), mention them honestly and constructively — never falsely claim "bank approved" when DSCR < 1.25x.
Write ALL output text in ${langDesc}.`,
    prompt: `Verified Project Facts (DO NOT alter these numbers):
- Business Title: ${displayName}
- Location: ${input.location} (${input.areaType}, ${input.premisesType}, ${input.businessScale})
- Category: ${input.entrepreneurCategory} | Experience: ${input.experienceLevel}
- Total Project Cost (CapEx): ₹${economics.capex.toLocaleString('en-IN')}
- Borrower Own Margin (${economics.statutoryMarginPct}%): ₹${economics.marginEquity.toLocaleString('en-IN')} (Savings provided: ₹${input.budget.toLocaleString('en-IN')}, Shortfall: ₹${economics.marginShortfall.toLocaleString('en-IN')})
- Initial Bank Term Loan: ₹${economics.loanAmount.toLocaleString('en-IN')} (${economics.tenureYears} yrs @ ${economics.interestRate}% p.a.)
- Monthly Bank EMI: ₹${economics.monthlyEmi.toLocaleString('en-IN')}
- Primary Subsidy Scheme: ${topScheme.name} (${topScheme.subsidyPercent}% back-ended subsidy = ₹${topScheme.subsidyAmount.toLocaleString('en-IN')})
- Revenue Unit: ${economics.itemUnitName} | Selling ₹${economics.unitPrice} vs Variable Cost ₹${economics.unitCost} (${economics.grossMarginPercent}% gross margin)
- Planned Sales: ${economics.dailySalesTarget}/day → Monthly Revenue ₹${economics.monthlyRevenue.toLocaleString('en-IN')}
- Monthly Total OpEx: ₹${economics.monthlyOpex.toLocaleString('en-IN')} (Fixed ₹${economics.fixedOpex.toLocaleString('en-IN')} + Variable ₹${economics.variableOpex.toLocaleString('en-IN')})
- Monthly Net Profit (after EMI): ₹${economics.netMonthlyProfit.toLocaleString('en-IN')}
- Daily Break-Even Units: ${economics.dailyBreakEvenTarget ?? 'Infeasible (price <= cost)'}
- True DSCR: ${economics.dscr}x (${economics.dscrStatus})
- Annual ROI: ${economics.annualRoiPercent}% | Payback: ${economics.paybackPeriodMonths ?? 'N/A'} months
- Viability Score: ${viabilityScore.total}/100 (${viabilityScore.label})
- Market Saturation: ${marketData.competitiveSaturation} | Regional Advantage: ${marketData.regionalAdvantage}
- Critical Market Risks: ${marketData.criticalRisks.join('; ')}
- Underwriting Warnings: ${verdict.warnings.length > 0 ? verdict.warnings.join('; ') : 'None'}

Return strict JSON matching this exact schema:
{
  "executiveSummary": "2 short plain-language paragraphs summarizing cost, financing, subsidy, monthly profit, DSCR, and honest viability verdict using exact numbers above.",
  "swot": {
    "strengths": ["3 specific strengths grounded in this business and location"],
    "weaknesses": ["3 honest operational weaknesses or financial constraints"],
    "opportunities": ["3 concrete local growth opportunities"],
    "threats": ["3 specific market/supply/regulatory threats"]
  },
  "suggestedMilestones": [
    { "phase": "Month 1", "title": "...", "target": "..." },
    { "phase": "Month 2", "title": "...", "target": "..." },
    { "phase": "Month 3-6", "title": "...", "target": "..." },
    { "phase": "Month 7-12", "title": "...", "target": "..." }
  ],
  "bankOfficerNotes": ["2-4 crisp talking points the entrepreneur should share with the bank branch manager"]
}`,
    schema: StrategySynthesisSchema,
    temperature: 0.3,
    maxOutputTokens: 2500,
  });

  const synthesis = synthCall.data;
  emitStepComplete(step5, {
    outputSummary: `Synthesized executive DPR, 4-quadrant SWOT, 4 milestones, and ${synthesis.bankOfficerNotes.length} banker talking points.`,
  });

  const result: AgentResult = {
    ventureName: displayName,
    executiveSummary: synthesis.executiveSummary,
    bankOfficerNotes: synthesis.bankOfficerNotes,
    market: {
      sectorCategory: marketData.sectorCategory,
      targetAudience: marketData.targetAudience,
      marketReach: marketData.marketReach,
      demandDrivers: marketData.demandDrivers,
      competitiveSaturation: marketData.competitiveSaturation,
      competitorInsights: marketData.competitorInsights,
      regionalAdvantage: marketData.regionalAdvantage,
      pricingStrategy: marketData.pricingStrategy,
      criticalRisks: marketData.criticalRisks,
      mitigationStrategies: marketData.mitigationStrategies,
    },
    viabilityScore,
    economics,
    schemes,
    concessionalPlan,
    licenses: technicalData.licenses,
    risks,
    swot: synthesis.swot,
    timelineRoi: {
      annualRoiPercent: economics.annualRoiPercent,
      paybackMonths: economics.paybackPeriodMonths,
      setupTimeDays: setupDays,
      timeToFirstSaleDays: firstSaleDays,
      operationalBreakEvenDays,
    },
    steps,
    suggestedMilestones: synthesis.suggestedMilestones,
    guardrailVerdict: verdict,
    timestamp: new Date().toISOString(),
  };

  onEvent?.({ type: 'complete', result });
  return result;
}
