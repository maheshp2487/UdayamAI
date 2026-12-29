import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AIServiceError, generateStructuredJson } from '@/lib/ai/client';
import { FinancialCalculator } from '@/lib/financial/financial-plan';

const AdvisoryRequestSchema = z.object({
  location: z.string().trim().min(2).max(150),
  businessCategory: z.string().trim().min(2).max(100),
  marginCapital: z.coerce.number().finite().positive().max(50_000_000),
  businessDetails: z.string().trim().max(500).default(''),
});

const AdvisoryViabilitySchema = z.object({
  summary: z.string().min(10).max(500),
  label: z.enum(['Excellent', 'Promising', 'Moderate', 'High Risk']),
  breakdown: z.object({
    marketDemand: z.coerce.number().min(0).max(100),
    competition: z.coerce.number().min(0).max(100),
    operationalFit: z.coerce.number().min(0).max(100),
    localFit: z.coerce.number().min(0).max(100),
  }),
  keyRisks: z.array(z.string().min(4)).min(2).max(4),
  recommendations: z.array(z.string().min(4)).min(2).max(4),
});

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const parsed = AdvisoryRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: parsed.error.issues[0]?.message || 'Invalid advisory input.',
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const financialPlan = FinancialCalculator.calculateConcessionalPlan(input.marginCapital);

  try {
    const aiCall = await generateStructuredJson({
      systemInstruction:
        'You are an Indian hyper-local MSME viability analyst. Assess the proposal honestly based on location, category, project cost, and details. Never fabricate guarantees.',
      prompt: `Assess business viability:
- Location: ${input.location}
- Category: ${input.businessCategory}
- Details: ${input.businessDetails || 'Standard unit'}
- Margin Capital (10%): ₹${input.marginCapital.toLocaleString('en-IN')}
- Structured Project Cost (100%): ₹${financialPlan.projectCost.toLocaleString('en-IN')}
- Eligible Scheme: ${financialPlan.schemeName} (Out of range: ${financialPlan.outOfRange})

Return strict JSON:
{
  "summary": "2-sentence local viability assessment",
  "label": "Excellent" | "Promising" | "Moderate" | "High Risk",
  "breakdown": { "marketDemand": 0-100, "competition": 0-100, "operationalFit": 0-100, "localFit": 0-100 },
  "keyRisks": ["risk 1", "risk 2"],
  "recommendations": ["recommendation 1", "recommendation 2"]
}`,
      schema: AdvisoryViabilitySchema,
      temperature: 0.25,
      maxOutputTokens: 1024,
    });

    const finScore = financialPlan.outOfRange
      ? 15
      : Math.round(
          (financialPlan.requestedLoan > 0
            ? financialPlan.effectiveLoan / financialPlan.requestedLoan
            : 1) *
            70 +
            (1 - Math.min((financialPlan.quarterlyPayment * 4) / financialPlan.projectCost, 1)) * 30
        );

    const b = aiCall.data.breakdown;
    const total = Math.round(
      b.marketDemand * 0.25 +
        b.competition * 0.2 +
        finScore * 0.25 +
        b.operationalFit * 0.15 +
        b.localFit * 0.15
    );

    return NextResponse.json({
      success: true,
      financial: financialPlan,
      viability: {
        total,
        label: aiCall.data.label,
        summary: aiCall.data.summary,
        breakdown: {
          marketDemand: Math.round(b.marketDemand),
          competition: Math.round(b.competition),
          financialFeasibility: finScore,
          operationalFit: Math.round(b.operationalFit),
          localFit: Math.round(b.localFit),
        },
        keyRisks: aiCall.data.keyRisks,
        recommendations: aiCall.data.recommendations,
      },
    });
  } catch (error) {
    const aiError =
      error instanceof AIServiceError
        ? { code: error.code, message: error.message }
        : { code: 'AI_UNAVAILABLE', message: 'Live AI viability analysis is currently unavailable.' };

    return NextResponse.json({
      success: true,
      financial: financialPlan,
      viability: null,
      aiError,
    });
  }
}
