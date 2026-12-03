import { z } from 'zod';

export const generationEnvironmentSchema = z.object({
  GROQ_API_KEY: z.string().trim().min(1),
  GROQ_PLAN: z.literal('free'),
});
