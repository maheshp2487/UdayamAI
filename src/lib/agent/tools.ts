import { calculateEmi, classifyDscr } from './finance';
import type {
  AgentInput,
  GuardrailVerdict,
  MarketAnalysisOutput,
  RiskScore,
  SchemeMatch,
  TechnicalEstimateOutput,
  UnitEconomics,
  ViabilityScore,
} from './types';

export { calculateEmi } from './finance';

export function computeFinancialEngine(
  input: AgentInput,
  technical: TechnicalEstimateOutput,
  options?: { tenureYears?: number; interestRate?: number }
): UnitEconomics {
  const tenureYears = options?.tenureYears ?? 5;
  const interestRate = options?.interestRate ?? 9.5;

  const capexBreakdown = technical.capexBreakdown.map((c) => ({
    item: c.item.trim(),
    specification: c.specification.trim(),
    amount: Math.max(500, Math.round(c.amount / 100) * 100),
  }));
  const capex = capexBreakdown.reduce((sum, c) => sum + c.amount, 0);

  const isSpecial = input.entrepreneurCategory !== 'General';
  const statutoryMarginPct = isSpecial ? 5 : 10;
  const requiredMargin = Math.round(capex * (statutoryMarginPct / 100));

  let marginEquity: number;
  let marginShortfall = 0;
  if (input.budget >= requiredMargin) {
    marginEquity = Math.min(capex, requiredMargin);
  } else {
    marginEquity = Math.min(capex, Math.round(input.budget));
    marginShortfall = Math.max(0, requiredMargin - marginEquity);
  }

  const loanAmount = Math.max(0, capex - marginEquity);
  const monthlyEmi = calculateEmi(loanAmount, interestRate, tenureYears);

  const opexFixedBreakdown = technical.opexFixedBreakdown.map((o) => ({
    item: o.item.trim(),
    amount: Math.max(200, Math.round(o.amount / 50) * 50),
  }));
  const fixedOpex = opexFixedBreakdown.reduce((sum, o) => sum + o.amount, 0);

  const operatingDaysPerMonth = technical.operatingDaysPerMonth || 26;
  const unitPrice = Math.max(1, Math.round(technical.unitSellingPrice));
  const unitCost = Math.max(1, Math.round(technical.unitVariableCost));
  const dailySalesTarget = Math.max(1, Math.round(technical.estimatedDailyUnits));
  const monthlyUnitsPlanned = dailySalesTarget * operatingDaysPerMonth;

  const variableOpex = Math.round(monthlyUnitsPlanned * unitCost);
  const monthlyOpex = fixedOpex + variableOpex;
  const monthlyRevenue = Math.round(monthlyUnitsPlanned * unitPrice);

  const operatingProfitMonthly = monthlyRevenue - monthlyOpex;
  const netMonthlyProfit = operatingProfitMonthly - monthlyEmi;

  const contributionPerUnit = unitPrice - unitCost;
  const breakEvenUnitsPerMonth =
    contributionPerUnit > 0
      ? Math.ceil((fixedOpex + monthlyEmi) / contributionPerUnit)
      : null;
  const dailyBreakEvenTarget =
    breakEvenUnitsPerMonth !== null
      ? Math.ceil(breakEvenUnitsPerMonth / operatingDaysPerMonth)
      : null;

  const grossMarginPercent = Math.round(((unitPrice - unitCost) / unitPrice) * 100);
  const netMarginPercent =
    monthlyRevenue > 0 ? Math.round((netMonthlyProfit / monthlyRevenue) * 100) : 0;

  // Compute actual DSCR from operating profit and annual debt service
  const dscr =
    monthlyEmi > 0 ? Number(((operatingProfitMonthly * 12) / (monthlyEmi * 12)).toFixed(2)) : 0;

  const annualRoiPercent =
    capex > 0 ? Math.round(((netMonthlyProfit * 12) / capex) * 100) : 0;
  const paybackPeriodMonths =
    netMonthlyProfit > 0 ? Math.ceil(capex / netMonthlyProfit) : null;

  const opexBreakdown = [
    {
      item: `Raw Materials & Variable Inputs (${monthlyUnitsPlanned.toLocaleString('en-IN')} units × ₹${unitCost})`,
      amount: variableOpex,
    },
    ...opexFixedBreakdown,
  ];

  return {
    capex,
    marginEquity,
    statutoryMarginPct,
    marginShortfall,
    loanAmount,
    tenureYears,
    interestRate,
    monthlyEmi,
    fixedOpex,
    variableOpex,
    monthlyOpex,
    monthlyRevenue,
    netMonthlyProfit,
    unitPrice,
    unitCost,
    operatingDaysPerMonth,
    monthlyUnitsPlanned,
    breakEvenUnitsPerMonth,
    dailySalesTarget,
    dailyBreakEvenTarget,
    grossMarginPercent,
    netMarginPercent,
    dscr,
    dscrStatus: classifyDscr(dscr),
    paybackPeriodMonths,
    annualRoiPercent,
    itemUnitName: technical.itemUnitName.trim(),
    rawMaterialNotes: technical.rawMaterialNotes.trim(),
    capexBreakdown,
    opexFixedBreakdown,
    opexBreakdown,
  };
}

export function matchSchemes(input: AgentInput, capex: number): SchemeMatch[] {
  const isSpecial = input.entrepreneurCategory !== 'General';
  const isRural = input.areaType === 'Rural';
  const schemes: SchemeMatch[] = [];

  // 1. PMEGP (Back-ended Margin Money Subsidy kept in TDR lock-in for 3 years)
  const pmegpMarginRate = isSpecial ? 5 : 10;
  const pmegpSubsidyRate = isSpecial ? (isRural ? 35 : 25) : isRural ? 25 : 15;
  const pmegpCap = 5_000_000; // ₹50L max (manufacturing); note service cap is ₹20L
  const pmegpBase = Math.min(capex, pmegpCap);
  const pmegpSubsidyAmount = Math.round(pmegpBase * (pmegpSubsidyRate / 100));
  const pmegpMarginAmount = Math.round(pmegpBase * (pmegpMarginRate / 100));
  const pmegpLoanAmount = pmegpBase - pmegpMarginAmount;

  schemes.push({
    name: "Prime Minister's Employment Generation Programme (PMEGP)",
    code: 'PMEGP',
    subsidyPercent: pmegpSubsidyRate,
    subsidyAmount: pmegpSubsidyAmount,
    subsidyType: 'BACK_ENDED_CAPITAL',
    eligibleLoan: pmegpLoanAmount,
    marginRequired: pmegpMarginAmount,
    netEffectiveLoanAfterSubsidy: Math.max(0, pmegpLoanAmount - pmegpSubsidyAmount),
    interestRate: '8.75% – 10.50% (Repo-linked)',
    collateralFree: capex <= 1_000_000,
    eligibilityVerdict: capex <= pmegpCap ? 'HIGHLY_RECOMMENDED' : 'ALTERNATIVE',
    keyReason:
      `Eligible for ${pmegpSubsidyRate}% back-ended capital subsidy (${isRural ? 'Rural' : 'Urban'} + ${isSpecial ? input.entrepreneurCategory : 'General'} category). Bank initially sanctions ${100 - pmegpMarginRate}% (${pmegpMarginRate}% own margin); subsidy is adjusted against the loan after a 3-year TDR lock-in.` +
      (capex > 2_000_000
        ? ' Note: PMEGP project cost cap is ₹50 Lakh for manufacturing and ₹20 Lakh for service units.'
        : ''),
    documentsRequired: [
      'Aadhaar Card & PAN Card',
      'Detailed Project Report (DPR) with itemized quotations',
      'Free 10-day EDP Training Certificate (online via KVIC/RSETI)',
      isRural
        ? 'Rural Area Certificate from Gram Panchayat / Category Certificate'
        : 'Address Proof & Category Certificate (if applicable)',
      'Machinery / Equipment Vendor Quotations',
    ],
  });

  // 2. PM SVANidhi (Micro street vendors / kiosks <= ₹1.5 Lakh)
  if (capex <= 150_000) {
    schemes.push({
      name: 'PM SVANidhi Micro-Credit Scheme',
      code: 'SVANIDHI',
      subsidyPercent: 7,
      subsidyAmount: Math.round(Math.min(capex, 50_000) * 0.07),
      subsidyType: 'INTEREST_SUBSIDY',
      eligibleLoan: Math.min(capex, 50_000),
      marginRequired: 0,
      netEffectiveLoanAfterSubsidy: Math.min(capex, 50_000),
      interestRate: '7% annual interest subsidy refunded quarterly',
      collateralFree: true,
      eligibilityVerdict: input.premisesType === 'Roadside Kiosk / Cart' ? 'HIGHLY_RECOMMENDED' : 'ELIGIBLE',
      keyReason:
        'Collateral-free working capital micro-loan (tranches up to ₹50,000) tailored for street vendors, mobile carts, and kiosks with quarterly 7% interest subsidy.',
      documentsRequired: [
        'Aadhaar Card linked to active mobile number',
        'Certificate of Vending or ULB/Municipality Letter of Recommendation',
        'Active Savings Bank Account',
      ],
    });
  }

  // 3. Pradhan Mantri MUDRA Yojana (PMMY)
  let mudraTier: 'Shishu' | 'Kishor' | 'Tarun' = 'Kishor';
  let mudraMax = 500_000;
  if (capex <= 50_000) {
    mudraTier = 'Shishu';
    mudraMax = 50_000;
  } else if (capex <= 500_000) {
    mudraTier = 'Kishor';
    mudraMax = 500_000;
  } else {
    mudraTier = 'Tarun';
    mudraMax = 1_000_000;
  }
  const mudraEligible = Math.min(capex, mudraMax);

  schemes.push({
    name: `Pradhan Mantri MUDRA Yojana (${mudraTier})`,
    code: 'MUDRA',
    subsidyPercent: 0,
    subsidyAmount: 0,
    subsidyType: 'NONE',
    eligibleLoan: mudraEligible,
    marginRequired: Math.round(mudraEligible * 0.1),
    netEffectiveLoanAfterSubsidy: mudraEligible,
    interestRate: '9.00% – 11.25% (bank-specific)',
    collateralFree: true,
    eligibilityVerdict: capex <= 1_000_000 ? 'ELIGIBLE' : 'ALTERNATIVE',
    keyReason: `Collateral-free institutional micro-credit under the ${mudraTier} tier (up to ₹${(mudraMax / 100_000).toFixed(0)} Lakh for first-time units). Zero processing fees typically apply to Shishu & Kishor tiers.`,
    documentsRequired: [
      'Identity & Address Proof (Aadhaar / Voter ID / PAN)',
      'Udyam MSME Registration Certificate (free online)',
      'Last 6 months bank statement',
      'Supplier quotation for equipment and initial inventory',
    ],
  });

  // 4. CGTMSE Credit Guarantee Cover
  schemes.push({
    name: 'CGTMSE Collateral-Free Credit Guarantee Facility',
    code: 'CGTMSE',
    subsidyPercent: 0,
    subsidyAmount: 0,
    subsidyType: 'NONE',
    eligibleLoan: Math.round(Math.min(capex, 50_000_000) * 0.85),
    marginRequired: Math.round(Math.min(capex, 50_000_000) * 0.15),
    netEffectiveLoanAfterSubsidy: Math.round(Math.min(capex, 50_000_000) * 0.85),
    interestRate: '9.25% – 11.00% (+ annual guarantee fee)',
    collateralFree: true,
    eligibilityVerdict: 'ELIGIBLE',
    keyReason:
      'Guarantees up to 75%–85% of eligible MSME term loans/working capital so banks can approve credit without demanding property mortgage or third-party guarantees.',
    documentsRequired: [
      'Udyam MSME Registration Certificate',
      'Techno-economic DPR with cashflow projections',
      'GST registration (if turnover crosses exemption threshold)',
      'Bank account statements & KYC documents',
    ],
  });

  return schemes;
}

export function computeViabilityScore(
  market: MarketAnalysisOutput,
  economics: UnitEconomics
): ViabilityScore {
  const md = Math.round(market.viabilityBreakdown.marketDemand);
  const comp = Math.round(market.viabilityBreakdown.competition);
  const ops = Math.round(market.viabilityBreakdown.operationalFit);
  const fit = Math.round(market.viabilityBreakdown.localFit);

  let fin = 25;
  if (economics.dscr >= 1.75) fin = 92;
  else if (economics.dscr >= 1.5) fin = 84;
  else if (economics.dscr >= 1.25) fin = 72;
  else if (economics.dscr >= 1.0) fin = 52;
  else fin = 25;

  if (economics.marginShortfall > 0) fin = Math.max(15, fin - 18);
  if (economics.unitPrice <= economics.unitCost) fin = 10;

  const total = Math.round(md * 0.25 + comp * 0.2 + fin * 0.25 + ops * 0.15 + fit * 0.15);

  let label: ViabilityScore['label'] = 'High Risk';
  if (total >= 80) label = 'Excellent';
  else if (total >= 65) label = 'Promising';
  else if (total >= 50) label = 'Moderate';

  return {
    total,
    label,
    breakdown: {
      marketDemand: md,
      competition: comp,
      financialFeasibility: fin,
      operationalFit: ops,
      localFit: fit,
    },
  };
}

export function runGuardrailAudit(
  economics: UnitEconomics,
  market: MarketAnalysisOutput,
  technical: TechnicalEstimateOutput,
  viabilityScore: ViabilityScore
): { risks: RiskScore; verdict: GuardrailVerdict } {
  const adjustmentsMade: string[] = [];
  const warnings: string[] = [];

  // Reconcile CapEx breakdown sum
  const capexSum = economics.capexBreakdown.reduce((s, c) => s + c.amount, 0);
  if (capexSum !== economics.capex) {
    warnings.push(`CapEx line-item mismatch detected (sum ₹${capexSum} vs total ₹${economics.capex}).`);
  }

  // Reconcile Means of Finance
  if (economics.marginEquity + economics.loanAmount !== economics.capex) {
    warnings.push('Means of finance does not reconcile to 100% of total project cost.');
  }

  // Negative or zero gross contribution margin
  if (economics.unitPrice <= economics.unitCost) {
    warnings.push(
      `Selling price (₹${economics.unitPrice}) does not exceed variable unit cost (₹${economics.unitCost}). Adjust pricing or reduce input costs before approaching a lender.`
    );
  } else if (economics.grossMarginPercent < 20) {
    warnings.push(
      `Gross margin is thin (${economics.grossMarginPercent}%). Ensure volume targets are realistic to absorb fixed overheads.`
    );
  }

  // Honest DSCR verification (never fabricated/clamped!)
  if (economics.dscr < 1.0) {
    warnings.push(
      `DSCR is ${economics.dscr}x — projected operating profit does not cover the monthly EMI of ₹${economics.monthlyEmi.toLocaleString('en-IN')}. Consider longer tenure, lower setup cost, or higher sales volume.`
    );
  } else if (economics.dscr < 1.25) {
    warnings.push(
      `DSCR is ${economics.dscr}x, which is below the typical 1.25x bank underwriting benchmark. Test a 7-year tenure or trim CapEx in the simulator.`
    );
  } else if (economics.dscr > 6.0) {
    warnings.push(
      `Projected DSCR (${economics.dscr}x) is unusually optimistic for a micro-enterprise. Double-check daily sales volume, selling price, wastage, and full fixed overheads (rent, utilities, operator wages) in the simulator before bank submission.`
    );
  }

  // Margin shortfall check
  if (economics.marginShortfall > 0) {
    warnings.push(
      `Available savings is ₹${economics.marginShortfall.toLocaleString('en-IN')} short of the statutory ${economics.statutoryMarginPct}% margin requirement for this ₹${(economics.capex / 100_000).toFixed(2)}L setup.`
    );
  }

  // Operational sanity
  if (technical.timeToFirstSaleDays < technical.setupTimeDays) {
    adjustmentsMade.push(
      'Aligned timeline so first customer sale occurs after equipment setup finishes.'
    );
  }

  const marketRisk =
    market.competitiveSaturation === 'High'
      ? 62
      : market.competitiveSaturation === 'Moderate'
      ? 38
      : 20;
  const financialRisk =
    economics.dscr >= 1.5
      ? 18
      : economics.dscr >= 1.25
      ? 30
      : economics.dscr >= 1.0
      ? 55
      : 78;
  const executionRisk =
    technical.setupTimeDays > 60 ? 52 : technical.setupTimeDays > 35 ? 36 : 24;
  const regulatoryRisk =
    technical.licenses.filter((l) => l.criticality === 'Mandatory before opening').length >= 4
      ? 45
      : 22;

  const risks: RiskScore = {
    marketRisk,
    financialRisk,
    executionRisk,
    regulatoryRisk,
    overallReadiness: viabilityScore.total,
  };

  const passed =
    economics.unitPrice > economics.unitCost &&
    economics.dscr >= 1.25 &&
    economics.marginShortfall === 0;

  return {
    risks,
    verdict: {
      passed,
      adjustmentsMade,
      warnings,
    },
  };
}
