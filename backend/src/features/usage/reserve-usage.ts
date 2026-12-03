import { z } from 'zod';
import { MAX_DAILY_REQUESTS, MAX_DAILY_RESERVED_TOKENS } from '../../config/limits.ts';
import { OperationError } from '../../lib/operation-error.ts';

export const usageSchema = z.strictObject({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  requests: z.number().int().nonnegative(),
  tokens: z.number().int().nonnegative(),
  paused: z.boolean(),
  lastFailure: z.string().max(64).optional(),
});
export type Usage = z.infer<typeof usageSchema>;

// The caller must hold the file lock and persist this result BEFORE making a request.
export function reserveUsage(saved: Usage | undefined, date: string, tokens: number): Usage {
  if (!Number.isSafeInteger(tokens) || tokens <= 0) throw new Error('Invalid reservation.');
  const ledger = saved?.date === date ? saved : { date, requests: 0, tokens: 0, paused: false };
  if (ledger.paused)
    throw new OperationError('LOCAL_PAUSED', 'Generation is paused for this UTC day.');
  if (ledger.requests >= MAX_DAILY_REQUESTS || ledger.tokens + tokens > MAX_DAILY_RESERVED_TOKENS) {
    throw new OperationError('LOCAL_LIMIT', 'Local daily limit reached. No provider call made.');
  }
  return { ...ledger, requests: ledger.requests + 1, tokens: ledger.tokens + tokens };
}
