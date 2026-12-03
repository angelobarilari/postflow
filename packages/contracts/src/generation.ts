import { z } from 'zod';

export const brandContextSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  audience: z.string().trim().min(1).max(500),
  context: z.string().trim().min(1).max(1500),
  confirmedProductClaims: z.array(z.string().min(1).max(300)).max(10),
});

export const inputSchema = z.strictObject({
  brand: brandContextSchema,
  platform: z.literal('threads').default('threads'),
  language: z.enum(['en', 'pt-BR']).default('en'),
  topic: z.string().trim().min(1).max(500),
  tone: z.enum(['playful', 'serious', 'gentle', 'educational', 'bold']).default('educational'),
});

export const postSchema = z.strictObject({
  body: z.string().trim().min(1).max(450),
  claims: z.array(z.string().min(1).max(300)).max(10),
  warnings: z.array(z.string().min(1).max(300)).max(10),
});
export const outputSchema = z.strictObject({ posts: z.array(postSchema).length(3) });
export type GenerationInput = z.infer<typeof inputSchema>;
export type GeneratedPosts = z.infer<typeof outputSchema>;

export const generationMetadataSchema = z.strictObject({
  provider: z.literal('groq'),
  model: z.string().min(1),
  promptVersion: z.string().min(1),
  language: inputSchema.shape.language.unwrap(),
  tone: inputSchema.shape.tone.unwrap(),
  platform: z.literal('threads'),
  simulated: z.literal(false),
  requiresHumanReview: z.literal(true),
  usage: z.strictObject({
    prompt_tokens: z.number().int().nonnegative(),
    completion_tokens: z.number().int().nonnegative(),
    total_tokens: z.number().int().nonnegative(),
  }),
  createdAt: z.iso.datetime(),
});
export const generationResultSchema = outputSchema.extend({ metadata: generationMetadataSchema });
export type GenerationResult = z.infer<typeof generationResultSchema>;
