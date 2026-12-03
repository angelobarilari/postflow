import { z } from 'zod';

const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine(
      (value) =>
        Array.from(value).every((character) => {
          const code = character.charCodeAt(0);
          return code !== 127 && (code >= 32 || code === 9 || code === 10);
        }),
      'Unsupported control character',
    );

/** The first template is a test concept, not confirmed official brand artwork. */
export const artInputSchema = z.strictObject({
  brand: text(40),
  language: z.enum(['en', 'pt-BR']).default('en'),
  category: text(40),
  headline: text(100),
  body: text(240),
  takeaway: text(70),
});
export type ArtInput = z.infer<typeof artInputSchema>;
