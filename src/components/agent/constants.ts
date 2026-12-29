import type { AgentInput, AgentResult } from '@/lib/agent/types';

export type ReportTabId =
  | 'summary'
  | 'equipment'
  | 'economics'
  | 'schemes'
  | 'swot'
  | 'timeline'
  | 'simulator';

export const REPORT_TAB_ORDER: ReportTabId[] = [
  'summary',
  'equipment',
  'economics',
  'schemes',
  'swot',
  'timeline',
  'simulator',
];

/**
 * Editable form draft where every field starts empty so users type and choose manually.
 */
export interface AgentFormDraft {
  idea: string;
  businessName: string;
  location: string;
  budget: string;
  businessScale: AgentInput['businessScale'] | '';
  premisesType: AgentInput['premisesType'] | '';
  experienceLevel: AgentInput['experienceLevel'] | '';
  entrepreneurCategory: AgentInput['entrepreneurCategory'] | '';
  areaType: AgentInput['areaType'] | '';
}

export interface SavedAppraisal {
  id: string;
  timestamp: string;
  ventureName: string;
  location: string;
  capex: number;
  margin: number;
  subsidy: number;
  subsidyPercent: number;
  dscr: number;
  loan: number;
  inputs: AgentInput;
  result?: AgentResult;
}

const STORAGE_KEY = 'udayam_saved_appraisals';

export function loadSavedAppraisals(): SavedAppraisal[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedAppraisal(inputs: AgentInput, result: AgentResult): SavedAppraisal | null {
  if (typeof window === 'undefined') return null;
  try {
    const savedItem: SavedAppraisal = {
      id: `dpr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      ventureName: result.ventureName,
      location: inputs.location,
      capex: result.economics.capex,
      margin: result.economics.marginEquity,
      subsidy: result.schemes[0]?.subsidyAmount || 0,
      subsidyPercent: result.schemes[0]?.subsidyPercent || 0,
      dscr: result.economics.dscr,
      loan: result.economics.loanAmount,
      inputs,
      result,
    };

    const existing = loadSavedAppraisals();
    const updated = [
      savedItem,
      ...existing.filter((x) => !(x.ventureName === result.ventureName && x.location === inputs.location)),
    ].slice(0, 15);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return savedItem;
  } catch {
    return null;
  }
}

export function removeSavedAppraisal(id: string): SavedAppraisal[] {
  const updated = loadSavedAppraisals().filter((x) => x.id !== id);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  }
  return updated;
}

export function clearAllSavedAppraisals(): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatLakhs(amount: number): string {
  return `₹${(amount / 100_000).toFixed(2)} Lakhs`;
}
