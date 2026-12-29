import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  SUPPORTED_LANGUAGES,
  VentureChatContextSchema,
} from '@/lib/agent/types';
import { AIServiceError, generateChatReply } from '@/lib/ai/client';

const ChatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(4000),
      })
    )
    .min(1, 'Please enter a question.')
    .max(30),
  context: VentureChatContextSchema,
  language: z.enum(SUPPORTED_LANGUAGES).default('en'),
});

export async function POST(req: Request) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.', code: 'INVALID_JSON' },
      { status: 400 }
    );
  }

  const parsed = ChatRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || 'Invalid chat payload.',
        code: 'VALIDATION_ERROR',
      },
      { status: 400 }
    );
  }

  const { messages, context, language } = parsed.data;
  const assistantName =
    language === 'hi'
      ? 'उद्यम सहायक (Udayam Assistant)'
      : language === 'ta'
      ? 'உத்யம் வழிகாட்டி (Udayam Assistant)'
      : 'Udayam Assistant';

  const langRule =
    language === 'hi'
      ? 'Hindi (हिन्दी, Devanagari script)'
      : language === 'ta'
      ? 'Tamil (தமிழ், Tamil script)'
      : 'Simple, warm, clear English';

  const hasContext = Boolean(context?.ventureName || context?.capex);
  const systemInstruction = `You are ${assistantName}, a practical, honest Indian MSME business and bank-loan advisor helping rural and semi-urban entrepreneurs.
Respond strictly in ${langRule}.
Use plain everyday language (explain DSCR simply as Bank Loan Safety Score, PMEGP as back-ended government capital subsidy locked in TDR for 3 years, Margin Money as the borrower's own contribution).
${
  hasContext
    ? `Active business plan context (quote exact figures when relevant, never alter them):\n${JSON.stringify(context, null, 2)}`
    : 'No active business plan is currently open; give accurate general guidance on Indian MSME schemes (PMEGP, MUDRA, PM SVANidhi, CGTMSE), licenses (Udyam, FSSAI, Shop & Establishment), machinery planning, and unit economics.'
}
Rules:
1. Keep responses concise (1–3 short paragraphs or tight bullet list).
2. Be honest about eligibility rules, collateral rules, and subsidy lock-in periods — never make false promises of guaranteed loan approval.
3. Do NOT use LaTeX math formatting. Write currency cleanly like ₹50,000.`;

  try {
    const reply = await generateChatReply({
      systemInstruction,
      messages,
      temperature: 0.4,
      maxOutputTokens: 1024,
    });

    return NextResponse.json({
      text: reply.text,
    });
  } catch (error) {
    if (error instanceof AIServiceError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status }
      );
    }
    console.error('Chat API error:', error);
    return NextResponse.json(
      {
        error: 'Unable to answer right now. Please try again.',
        code: 'CHAT_ERROR',
      },
      { status: 500 }
    );
  }
}
