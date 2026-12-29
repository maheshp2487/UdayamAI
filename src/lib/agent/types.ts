import { z } from 'zod';
import type { ConcessionalLoanResult } from '../financial/financial-plan';

export const BUSINESS_SCALES = [
  'Micro / Mobile Kiosk',
  'Standard Small Commercial Unit',
  'Expanded Facility / Production Plant',
] as const;

export const PREMISES_TYPES = [
  'Roadside Kiosk / Cart',
  'Rented Commercial Space',
  'Owned Land / House Front',
] as const;

export const EXPERIENCE_LEVELS = [
  'Beginner / First-Time',
  'Experienced (1-3 Years)',
  'Skilled / Artisan',
] as const;

export const ENTREPRENEUR_CATEGORIES = [
  'General',
  'Women',
  'SC / ST',
  'OBC / Minorities',
  'Ex-Servicemen',
] as const;

export const AREA_TYPES = ['Rural', 'Urban'] as const;
export const SUPPORTED_LANGUAGES = ['en', 'hi', 'ta'] as const;

export const AgentInputSchema = z.object({
  idea: z.string().trim().min(3, 'Please describe your business idea (at least 3 characters).').max(200),
  businessName: z.string().trim().max(120).optional(),
  location: z.string().trim().min(2, 'Please provide your district and state.').max(150),
  budget: z.coerce
    .number()
    .finite()
    .min(5000, 'Starting savings (margin money) must be at least ₹5,000.')
    .max(50_000_000, 'Maximum supported margin input is ₹5 Crore.'),
  businessScale: z.enum(BUSINESS_SCALES),
  premisesType: z.enum(PREMISES_TYPES),
  experienceLevel: z.enum(EXPERIENCE_LEVELS),
  entrepreneurCategory: z.enum(ENTREPRENEUR_CATEGORIES),
  areaType: z.enum(AREA_TYPES),
  language: z.enum(SUPPORTED_LANGUAGES).default('en'),
});

export type AgentInput = z.infer<typeof AgentInputSchema>;

// ── Agent 1 Output Schema: Market & Location Intelligence ──
export const MarketAnalysisSchema = z.object({
  sectorCategory: z.string().min(2).max(80),
  targetAudience: z.string().min(10).max(400),
  marketReach: z.object({
    immediateRadiusKm: z.coerce.number().min(1).max(25),
    extendedRadiusKm: z.coerce.number().min(2).max(60),
    estimatedHouseholds: z.string().min(2).max(100),
    distributionChannels: z.array(z.string().min(2)).min(2).max(5),
  }),
  demandDrivers: z.array(z.string().min(4)).min(3).max(5),
  competitiveSaturation: z.enum(['Low', 'Moderate', 'High']),
  competitorInsights: z.string().min(10).max(500),
  regionalAdvantage: z.string().min(10).max(400),
  pricingStrategy: z.object({
    suggestedRange: z.string().min(2).max(80),
    entryPrice: z.string().min(1).max(60),
    premiumPrice: z.string().min(1).max(60),
    reasoning: z.string().min(10).max(400),
  }),
  criticalRisks: z.array(z.string().min(5)).min(3).max(5),
  mitigationStrategies: z.array(z.string().min(5)).min(3).max(5),
  viabilityBreakdown: z.object({
    marketDemand: z.coerce.number().min(0).max(100),
    competition: z.coerce.number().min(0).max(100),
    operationalFit: z.coerce.number().min(0).max(100),
    localFit: z.coerce.number().min(0).max(100),
  }),
});

export type MarketAnalysisOutput = z.infer<typeof MarketAnalysisSchema>;

// ── Agent 2 Output Schema: Technical Machinery & Unit Economics ──
export const StatutoryLicenseSchema = z.object({
  name: z.string().min(2).max(140),
  authority: z.string().min(2).max(140),
  timelineDays: z.coerce.number().int().min(1).max(180),
  criticality: z.enum([
    'Mandatory before opening',
    'Within 30 days of launch',
    'Recommended for scaling',
  ]),
});

export const TechnicalEstimateSchema = z.object({
  itemUnitName: z.string().min(2).max(100),
  unitSellingPrice: z.coerce.number().positive().max(1_000_000),
  unitVariableCost: z.coerce.number().positive().max(1_000_000),
  estimatedDailyUnits: z.coerce.number().int().min(1).max(50_000),
  operatingDaysPerMonth: z.coerce.number().int().min(20).max(30).default(26),
  setupTimeDays: z.coerce.number().int().min(5).max(180),
  timeToFirstSaleDays: z.coerce.number().int().min(7).max(240),
  capexBreakdown: z
    .array(
      z.object({
        item: z.string().min(2).max(140),
        specification: z.string().min(2).max(180),
        amount: z.coerce.number().positive().max(50_000_000),
      })
    )
    .min(4)
    .max(8),
  opexFixedBreakdown: z
    .array(
      z.object({
        item: z.string().min(2).max(140),
        amount: z.coerce.number().positive().max(5_000_000),
      })
    )
    .min(2)
    .max(6),
  rawMaterialNotes: z.string().min(5).max(300),
  licenses: z.array(StatutoryLicenseSchema).min(3).max(6),
});

export type TechnicalEstimateOutput = z.infer<typeof TechnicalEstimateSchema>;

// ── Agent 3 Output Schema: Strategy, SWOT & Executive Synthesis ──
export const StrategySynthesisSchema = z.object({
  executiveSummary: z.string().min(40).max(1200),
  swot: z.object({
    strengths: z.array(z.string().min(5)).min(3).max(4),
    weaknesses: z.array(z.string().min(5)).min(3).max(4),
    opportunities: z.array(z.string().min(5)).min(3).max(4),
    threats: z.array(z.string().min(5)).min(3).max(4),
  }),
  suggestedMilestones: z
    .array(
      z.object({
        phase: z.string().min(2).max(40),
        title: z.string().min(2).max(120),
        target: z.string().min(10).max(400),
      })
    )
    .length(4),
  bankOfficerNotes: z.array(z.string().min(8)).min(2).max(4),
});

export type StrategySynthesisOutput = z.infer<typeof StrategySynthesisSchema>;

// ── Domain Types ──
export type AgentToolType =
  | 'MARKET_ANALYSIS'
  | 'UNIT_ECONOMICS'
  | 'FINANCIAL_ENGINE'
  | 'SCHEME_OPTIMIZER'
  | 'GUARDRAIL_VALIDATION'
  | 'STRATEGY_SYNTHESIS';

export interface AgentStep {
  id: string;
  title: string;
  tool: AgentToolType;
  status: 'pending' | 'running' | 'completed' | 'error';
  thought: string;
  outputSummary?: string;
}

export type DscrStatus = 'PRIME' | 'BANKABLE' | 'MARGINAL' | 'BELOW_THRESHOLD';

export interface UnitEconomics {
  capex: number;
  marginEquity: number;
  statutoryMarginPct: number;
  marginShortfall: number;
  loanAmount: number;
  tenureYears: number;
  interestRate: number;
  monthlyEmi: number;
  fixedOpex: number;
  variableOpex: number;
  monthlyOpex: number;
  monthlyRevenue: number;
  netMonthlyProfit: number;
  unitPrice: number;
  unitCost: number;
  operatingDaysPerMonth: number;
  monthlyUnitsPlanned: number;
  breakEvenUnitsPerMonth: number | null;
  dailySalesTarget: number;
  dailyBreakEvenTarget: number | null;
  grossMarginPercent: number;
  netMarginPercent: number;
  dscr: number;
  dscrStatus: DscrStatus;
  paybackPeriodMonths: number | null;
  annualRoiPercent: number;
  itemUnitName: string;
  rawMaterialNotes: string;
  capexBreakdown: { item: string; specification: string; amount: number }[];
  opexFixedBreakdown: { item: string; amount: number }[];
  opexBreakdown: { item: string; amount: number }[];
}

export type StatutoryLicense = z.infer<typeof StatutoryLicenseSchema>;

export interface SchemeMatch {
  name: string;
  code: 'PMEGP' | 'SVANIDHI' | 'MUDRA' | 'CGTMSE';
  subsidyPercent: number;
  subsidyAmount: number;
  subsidyType: 'BACK_ENDED_CAPITAL' | 'INTEREST_SUBSIDY' | 'NONE';
  eligibleLoan: number;
  marginRequired: number;
  netEffectiveLoanAfterSubsidy: number;
  interestRate: string;
  collateralFree: boolean;
  eligibilityVerdict: 'HIGHLY_RECOMMENDED' | 'ELIGIBLE' | 'ALTERNATIVE';
  keyReason: string;
  documentsRequired: string[];
}

export interface MarketInsights {
  sectorCategory: string;
  targetAudience: string;
  marketReach: {
    immediateRadiusKm: number;
    extendedRadiusKm: number;
    estimatedHouseholds: string;
    distributionChannels: string[];
  };
  demandDrivers: string[];
  competitiveSaturation: 'Low' | 'Moderate' | 'High';
  competitorInsights: string;
  regionalAdvantage: string;
  pricingStrategy: {
    suggestedRange: string;
    entryPrice: string;
    premiumPrice: string;
    reasoning: string;
  };
  criticalRisks: string[];
  mitigationStrategies: string[];
}

export interface ViabilityScore {
  total: number;
  label: 'Excellent' | 'Promising' | 'Moderate' | 'High Risk';
  breakdown: {
    marketDemand: number;
    competition: number;
    financialFeasibility: number;
    operationalFit: number;
    localFit: number;
  };
}

export interface SwotAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface LaunchRoiTimeline {
  annualRoiPercent: number;
  paybackMonths: number | null;
  setupTimeDays: number;
  timeToFirstSaleDays: number;
  operationalBreakEvenDays: number | null;
}

export interface RiskScore {
  marketRisk: number;
  financialRisk: number;
  executionRisk: number;
  regulatoryRisk: number;
  overallReadiness: number;
}

export interface GuardrailVerdict {
  passed: boolean;
  adjustmentsMade: string[];
  warnings: string[];
}

export interface AgentResult {
  ventureName: string;
  executiveSummary: string;
  bankOfficerNotes: string[];
  market: MarketInsights;
  viabilityScore: ViabilityScore;
  economics: UnitEconomics;
  schemes: SchemeMatch[];
  concessionalPlan: ConcessionalLoanResult;
  licenses: StatutoryLicense[];
  risks: RiskScore;
  swot: SwotAnalysis;
  timelineRoi: LaunchRoiTimeline;
  steps: AgentStep[];
  suggestedMilestones: { phase: string; title: string; target: string }[];
  guardrailVerdict: GuardrailVerdict;
  timestamp: string;
}

// ── Streaming Event Contract ──
export type AgentStreamEvent =
  | { type: 'step_start'; step: AgentStep }
  | { type: 'step_complete'; step: AgentStep }
  | { type: 'complete'; result: AgentResult }
  | { type: 'error'; code: string; message: string };

// ── Shared Chat Context Contract (used by FloatingCopilot & /api/chat) ──
export const VentureChatContextSchema = z
  .object({
    ventureName: z.string().optional(),
    location: z.string().optional(),
    areaType: z.enum(AREA_TYPES).optional(),
    entrepreneurCategory: z.enum(ENTREPRENEUR_CATEGORIES).optional(),
    capex: z.number().optional(),
    marginEquity: z.number().optional(),
    loanAmount: z.number().optional(),
    monthlyEmi: z.number().optional(),
    monthlyRevenue: z.number().optional(),
    monthlyOpex: z.number().optional(),
    netMonthlyProfit: z.number().optional(),
    dscr: z.number().optional(),
    dscrStatus: z.string().optional(),
    dailySalesTarget: z.number().optional(),
    dailyBreakEvenTarget: z.number().nullable().optional(),
    itemUnitName: z.string().optional(),
    topSchemeName: z.string().optional(),
    subsidyPercent: z.number().optional(),
    subsidyAmount: z.number().optional(),
  })
  .optional();

export type VentureChatContext = z.infer<typeof VentureChatContextSchema>;
