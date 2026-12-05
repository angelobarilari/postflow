import { z } from 'zod';
import { artInputSchema } from './art.ts';

/** Conservative local copy policy; not a claim of verified Instagram API limits. */
export const postCopySchema = z.strictObject({
  language: artInputSchema.shape.language,
  caption: z.string().trim().min(1).max(2000),
  art: artInputSchema.omit({ brand: true, language: true }),
});
