import { NextResponse } from 'next/server';
import { isGeminiConfigured } from '@/lib/ai/client';
import { FinancialCalculator } from '@/lib/financial/financial-plan';

export const dynamic = 'force-dynamic';

export async function GET() {
  const boundaryTests = FinancialCalculator.runBoundaryTests();
  return NextResponse.json({
    status: boundaryTests.passed ? 'ok' : 'degraded',
    aiConfigured: isGeminiConfigured(),
    financialEngineChecks: boundaryTests,
    timestamp: new Date().toISOString(),
  });
}
