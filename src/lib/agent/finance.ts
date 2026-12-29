import type { DscrStatus, UnitEconomics } from './types';

export function calculateEmi(
  principal: number,
  annualRatePct: number,
  tenureYears: number
): number {
  if (principal <= 0 || tenureYears <= 0) return 0;
  const totalMonths = tenureYears * 12;
  if (annualRatePct <= 0) return Math.round(principal / totalMonths);
  const monthlyRate = annualRatePct / (12 * 100);
  const factor = Math.pow(1 + monthlyRate, totalMonths);
  const emi = (principal * monthlyRate * factor) / (factor - 1);
  return Math.round(emi);
}

export function classifyDscr(dscr: number): DscrStatus {
  if (dscr >= 1.5) return 'PRIME';
  if (dscr >= 1.25) return 'BANKABLE';
  if (dscr >= 1.0) return 'MARGINAL';
  return 'BELOW_THRESHOLD';
}

export function getDscrLabel(status: DscrStatus): string {
  switch (status) {
    case 'PRIME':
      return 'Prime Bankable';
    case 'BANKABLE':
      return 'Bank Approved Threshold';
    case 'MARGINAL':
      return 'Tight Margin (Review Needed)';
    case 'BELOW_THRESHOLD':
      return 'Below 1.25x Bank Minimum';
  }
}

/**
 * Pure client/server recomputation of repayment-dependent metrics
 * when the borrower changes loan tenure (e.g., 3Y / 5Y / 7Y).
 * Keeps every metric in sync with zero drift.
 */
export function recomputeEconomicsForTenure(
  base: UnitEconomics,
  tenureYears: number,
  interestRate = base.interestRate
): UnitEconomics {
  const monthlyEmi = calculateEmi(base.loanAmount, interestRate, tenureYears);
  const operatingProfitMonthly = base.monthlyRevenue - base.monthlyOpex;
  const netMonthlyProfit = operatingProfitMonthly - monthlyEmi;
  const netMarginPercent =
    base.monthlyRevenue > 0 ? Math.round((netMonthlyProfit / base.monthlyRevenue) * 100) : 0;

  const dscr =
    monthlyEmi > 0 ? Number(((operatingProfitMonthly * 12) / (monthlyEmi * 12)).toFixed(2)) : 0;

  const contributionPerUnit = base.unitPrice - base.unitCost;
  const breakEvenUnitsPerMonth =
    contributionPerUnit > 0
      ? Math.ceil((base.fixedOpex + monthlyEmi) / contributionPerUnit)
      : null;
  const dailyBreakEvenTarget =
    breakEvenUnitsPerMonth !== null
      ? Math.ceil(breakEvenUnitsPerMonth / base.operatingDaysPerMonth)
      : null;

  const annualRoiPercent =
    base.capex > 0 ? Math.round(((netMonthlyProfit * 12) / base.capex) * 100) : 0;
  const paybackPeriodMonths =
    netMonthlyProfit > 0 ? Math.ceil(base.capex / netMonthlyProfit) : null;

  return {
    ...base,
    tenureYears,
    interestRate,
    monthlyEmi,
    netMonthlyProfit,
    netMarginPercent,
    dscr,
    dscrStatus: classifyDscr(dscr),
    breakEvenUnitsPerMonth,
    dailyBreakEvenTarget,
    annualRoiPercent,
    paybackPeriodMonths,
  };
}

export interface SimulationParams {
  volumeMultiplierPct: number;
  priceChangePct: number;
  costInflationPct: number;
}

export interface SimulationOutcome {
  simUnitPrice: number;
  simUnitCost: number;
  simDailyUnits: number;
  simMonthlyUnits: number;
  simMonthlyRevenue: number;
  simVariableOpex: number;
  simFixedOpex: number;
  simMonthlyEmi: number;
  simNetProfit: number;
  simBreakEvenDailyUnits: number | null;
  simDscr: number;
  simDscrStatus: DscrStatus;
}

export function runSensitivitySimulation(
  econ: UnitEconomics,
  params: SimulationParams
): SimulationOutcome {
  const simUnitPrice = Math.max(1, Math.round(econ.unitPrice * (1 + params.priceChangePct / 100)));
  const simUnitCost = Math.max(1, Math.round(econ.unitCost * (1 + params.costInflationPct / 100)));
  const simDailyUnits = Math.max(
    1,
    Math.round(econ.dailySalesTarget * (params.volumeMultiplierPct / 100))
  );
  const simMonthlyUnits = simDailyUnits * econ.operatingDaysPerMonth;
  const simMonthlyRevenue = simMonthlyUnits * simUnitPrice;
  const simVariableOpex = simMonthlyUnits * simUnitCost;
  const simFixedOpex = econ.fixedOpex;
  const simMonthlyEmi = econ.monthlyEmi;

  const operatingProfit = simMonthlyRevenue - simFixedOpex - simVariableOpex;
  const simNetProfit = operatingProfit - simMonthlyEmi;

  const contribution = simUnitPrice - simUnitCost;
  const breakEvenMonthly =
    contribution > 0 ? Math.ceil((simFixedOpex + simMonthlyEmi) / contribution) : null;
  const simBreakEvenDailyUnits =
    breakEvenMonthly !== null ? Math.ceil(breakEvenMonthly / econ.operatingDaysPerMonth) : null;

  const simDscr =
    simMonthlyEmi > 0 ? Number(((operatingProfit * 12) / (simMonthlyEmi * 12)).toFixed(2)) : 0;

  return {
    simUnitPrice,
    simUnitCost,
    simDailyUnits,
    simMonthlyUnits,
    simMonthlyRevenue,
    simVariableOpex,
    simFixedOpex,
    simMonthlyEmi,
    simNetProfit,
    simBreakEvenDailyUnits,
    simDscr,
    simDscrStatus: classifyDscr(simDscr),
  };
}
