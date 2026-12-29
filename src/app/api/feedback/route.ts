import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const FeedbackSchema = z.object({
  category: z.enum(['bug', 'feature', 'financial', 'ux', 'general']),
  uxRating: z.coerce.number().int().min(1).max(5),
  finRating: z.coerce.number().int().min(1).max(5),
  message: z.string().trim().max(2000).default(''),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .or(z.literal(''))
    .default(''),
});

export interface FeedbackEntry {
  id: string;
  category: 'bug' | 'feature' | 'financial' | 'ux' | 'general';
  uxRating: number;
  finRating: number;
  message: string;
  email: string;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const FEEDBACK_FILE = path.join(DATA_DIR, 'feedback.json');

async function readFeedbackEntries(): Promise<FeedbackEntry[]> {
  try {
    const raw = await readFile(FEEDBACK_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function GET() {
  const entries = await readFeedbackEntries();
  const count = entries.length;
  const avgUx = count
    ? Number((entries.reduce((s, e) => s + e.uxRating, 0) / count).toFixed(2))
    : 0;
  const avgFin = count
    ? Number((entries.reduce((s, e) => s + e.finRating, 0) / count).toFixed(2))
    : 0;

  return NextResponse.json({
    count,
    avgUx,
    avgFin,
    entries: entries.slice(0, 50).map((e) => ({
      id: e.id,
      category: e.category,
      uxRating: e.uxRating,
      finRating: e.finRating,
      message: e.message,
      hasEmail: Boolean(e.email),
      createdAt: e.createdAt,
    })),
  });
}

export async function POST(req: Request) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const parsed = FeedbackSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please complete all required fields.' },
      { status: 400 }
    );
  }

  const entry: FeedbackEntry = {
    id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };

  try {
    await mkdir(DATA_DIR, { recursive: true });
    const existing = await readFeedbackEntries();
    const updated = [entry, ...existing].slice(0, 500);
    await writeFile(FEEDBACK_FILE, JSON.stringify(updated, null, 2), 'utf8');
  } catch (err) {
    console.error('Feedback persistence error:', err);
    return NextResponse.json(
      { error: 'Unable to save feedback right now. Please try again.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, id: entry.id }, { status: 201 });
}
