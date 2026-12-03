import { z } from 'zod';

export const usageSchema = z.strictObject({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  requests: z.number().int().nonnegative(),
  tokens: z.number().int().nonnegative(),
  paused: z.boolean(),
  lastFailure: z.string().max(64).optional(),
});
export type Usage = z.infer<typeof usageSchema>;
