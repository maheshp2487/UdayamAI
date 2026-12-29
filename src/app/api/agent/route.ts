import { NextResponse } from 'next/server';
import { runVentureAgent } from '@/lib/agent/orchestrator';
import { AgentInputSchema, type AgentStreamEvent } from '@/lib/agent/types';
import { AIServiceError } from '@/lib/ai/client';

export const maxDuration = 120;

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

  const parsed = AgentInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || 'Please check your business plan inputs.',
        code: 'VALIDATION_ERROR',
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const url = new URL(req.url);
  const wantsStream =
    url.searchParams.get('stream') === '1' ||
    (req.headers.get('accept') || '').includes('application/x-ndjson');

  if (wantsStream) {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (event: AgentStreamEvent) => {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        };

        try {
          await runVentureAgent(parsed.data, send);
        } catch (error) {
          if (error instanceof AIServiceError) {
            send({ type: 'error', code: error.code, message: error.message });
          } else {
            console.error('Agent streaming API error:', error);
            send({
              type: 'error',
              code: 'AGENT_ERROR',
              message:
                error instanceof Error
                  ? error.message
                  : 'Failed to execute project appraisal pipeline.',
            });
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  }

  try {
    const result = await runVentureAgent(parsed.data);
    return NextResponse.json({ success: true, result });
  } catch (error) {
    if (error instanceof AIServiceError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status }
      );
    }
    console.error('Agent API error:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to execute project appraisal pipeline.',
        code: 'AGENT_ERROR',
      },
      { status: 500 }
    );
  }
}
