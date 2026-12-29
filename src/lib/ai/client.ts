import { GoogleGenAI, type Content } from '@google/genai';
import type { z } from 'zod';

export type AIServiceErrorCode =
  | 'AI_NOT_CONFIGURED'
  | 'AI_RATE_LIMITED'
  | 'AI_INVALID_OUTPUT'
  | 'AI_UNAVAILABLE';

export class AIServiceError extends Error {
  readonly code: AIServiceErrorCode;
  readonly status: number;

  constructor(code: AIServiceErrorCode, message: string, status = 502) {
    super(message);
    this.name = 'AIServiceError';
    this.code = code;
    this.status = status;
  }
}

const DEFAULT_MODEL_CHAIN = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.6-flash',
];

const REQUEST_TIMEOUT_MS = 25_000;

export function getGeminiApiKey(): string | null {
  const raw = process.env.GOOGLE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
  const key = raw.trim().replace(/^"|"$/g, '');
  if (!key) return null;
  if (/^your[_-]/i.test(key)) return null;
  return key;
}

export function isGeminiConfigured(): boolean {
  return getGeminiApiKey() !== null;
}

export function getModelChain(): string[] {
  const preferred = process.env.GEMINI_MODEL?.trim();
  const candidates = preferred ? [preferred, ...DEFAULT_MODEL_CHAIN] : DEFAULT_MODEL_CHAIN;
  return Array.from(new Set(candidates.filter(Boolean)));
}

function getClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new AIServiceError(
      'AI_NOT_CONFIGURED',
      'Google Gemini API key is not configured. Set GOOGLE_GEMINI_API_KEY in your environment.',
      503
    );
  }
  return new GoogleGenAI({ apiKey });
}

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenced) return fenced[1].trim();
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

function classifyProviderError(err: unknown): { isRateLimit: boolean; message: string } {
  const message = err instanceof Error ? err.message : String(err);
  const isRateLimit = /429|RESOURCE_EXHAUSTED|quota|rate.?limit/i.test(message);
  return { isRateLimit, message };
}

export interface StructuredJsonParams<T> {
  systemInstruction: string;
  prompt: string;
  schema: z.ZodType<T>;
  temperature?: number;
  maxOutputTokens?: number;
}

export interface StructuredJsonResult<T> {
  data: T;
  modelUsed: string;
  durationMs: number;
}

export async function generateStructuredJson<T>(
  params: StructuredJsonParams<T>
): Promise<StructuredJsonResult<T>> {
  const ai = getClient();
  const models = getModelChain();
  const start = Date.now();
  let lastError: AIServiceError | null = null;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.prompt,
        config: {
          systemInstruction: params.systemInstruction,
          temperature: params.temperature ?? 0.25,
          maxOutputTokens: params.maxOutputTokens ?? 4096,
          responseMimeType: 'application/json',
          abortSignal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        },
      });

      const text = response.text;
      if (!text) {
        lastError = new AIServiceError(
          'AI_INVALID_OUTPUT',
          `Model ${model} returned an empty response.`,
          502
        );
        continue;
      }

      let parsedRaw: unknown;
      try {
        parsedRaw = JSON.parse(extractJsonText(text));
      } catch {
        lastError = new AIServiceError(
          'AI_INVALID_OUTPUT',
          `Model ${model} returned malformed JSON.`,
          502
        );
        continue;
      }

      const validated = params.schema.safeParse(parsedRaw);
      if (!validated.success) {
        console.warn(`Schema validation failed on ${model}:`, validated.error.issues.slice(0, 3));
        lastError = new AIServiceError(
          'AI_INVALID_OUTPUT',
          `Model ${model} output did not match the expected structure.`,
          502
        );
        continue;
      }

      return {
        data: validated.data,
        modelUsed: model,
        durationMs: Date.now() - start,
      };
    } catch (err) {
      const { isRateLimit, message } = classifyProviderError(err);
      console.warn(`Gemini structured call failed on ${model}:`, message);
      lastError = new AIServiceError(
        isRateLimit ? 'AI_RATE_LIMITED' : 'AI_UNAVAILABLE',
        isRateLimit
          ? 'The AI service is temporarily rate-limited. Please retry in a few seconds.'
          : 'Unable to reach the AI service right now. Please try again.',
        isRateLimit ? 429 : 502
      );
    }
  }

  throw (
    lastError ??
    new AIServiceError('AI_UNAVAILABLE', 'All configured Gemini models failed to respond.', 502)
  );
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatReplyParams {
  systemInstruction: string;
  messages: ChatTurn[];
  temperature?: number;
  maxOutputTokens?: number;
}

export interface ChatReplyResult {
  text: string;
  modelUsed: string;
  durationMs: number;
}

export async function generateChatReply(params: ChatReplyParams): Promise<ChatReplyResult> {
  const ai = getClient();
  const models = getModelChain();
  const start = Date.now();

  // Gemini multi-turn history must begin with a user turn.
  const firstUserIdx = params.messages.findIndex((m) => m.role === 'user');
  const trimmedHistory = firstUserIdx >= 0 ? params.messages.slice(firstUserIdx) : params.messages;

  const contents: Content[] = trimmedHistory.map((turn) => ({
    role: turn.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: turn.content }],
  }));

  if (contents.length === 0) {
    throw new AIServiceError('AI_INVALID_OUTPUT', 'At least one user message is required.', 400);
  }

  let lastError: AIServiceError | null = null;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: params.systemInstruction,
          temperature: params.temperature ?? 0.4,
          maxOutputTokens: params.maxOutputTokens ?? 1024,
          abortSignal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        },
      });

      const text = response.text?.trim();
      if (!text) {
        lastError = new AIServiceError(
          'AI_INVALID_OUTPUT',
          `Model ${model} returned an empty chat reply.`,
          502
        );
        continue;
      }

      return {
        text,
        modelUsed: model,
        durationMs: Date.now() - start,
      };
    } catch (err) {
      const { isRateLimit, message } = classifyProviderError(err);
      console.warn(`Gemini chat call failed on ${model}:`, message);
      lastError = new AIServiceError(
        isRateLimit ? 'AI_RATE_LIMITED' : 'AI_UNAVAILABLE',
        isRateLimit
          ? 'The AI advisor is temporarily rate-limited. Please try again shortly.'
          : 'Unable to reach the AI advisor right now. Please try again.',
        isRateLimit ? 429 : 502
      );
    }
  }

  throw (
    lastError ??
    new AIServiceError('AI_UNAVAILABLE', 'All configured Gemini models failed to respond.', 502)
  );
}
