import { z } from 'zod';
import { inputSchema, generationResultSchema, postSchema } from './generation.ts';
import { brandVersionSchema } from './brands.ts';

const storedInputSchema = inputSchema.extend({
  platform: inputSchema.shape.platform.unwrap(),
  language: inputSchema.shape.language.unwrap(),
  tone: inputSchema.shape.tone.unwrap(),
});
export const draftIdSchema = z.uuid();
export const generationIdSchema = z.uuid();

export const draftSchema = postSchema.extend({
  id: draftIdSchema,
  revision: z.literal(1),
  status: z.literal('DRAFT'),
});
export const generationRecordSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: generationIdSchema,
  brand: brandVersionSchema,
  input: storedInputSchema,
  metadata: generationResultSchema.shape.metadata,
  drafts: z.array(draftSchema).length(3),
});
export type GenerationRecord = z.infer<typeof generationRecordSchema>;
