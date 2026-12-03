import { z } from 'zod';
import { outputSchema } from '@postflow/contracts/generation';

// Derive field structure from the canonical contract. Keep size constraints local
// to retain the provider wire shape already exercised by the feasibility test.
export const postsResponseJsonSchema = z.toJSONSchema(outputSchema, {
  target: 'draft-7',
  override: ({ jsonSchema }) => {
    delete jsonSchema.minLength;
    delete jsonSchema.maxLength;
    delete jsonSchema.minItems;
    delete jsonSchema.maxItems;
  },
});
delete postsResponseJsonSchema.$schema;

export const completionEnvelopeSchema = z.object({
  choices: z
    .array(
      z.object({
        finish_reason: z.string(),
        message: z.object({ content: z.string().nullable() }),
      }),
    )
    .min(1),
  usage: z.object({
    prompt_tokens: z.number().int().nonnegative(),
    completion_tokens: z.number().int().nonnegative(),
    total_tokens: z.number().int().nonnegative(),
  }),
});
