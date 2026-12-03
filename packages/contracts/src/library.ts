import { z } from 'zod';
import {
  brandContextSchema,
  inputSchema,
  generationResultSchema,
  postSchema,
} from './generation.ts';

export const brandKeySchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);
const storedInputSchema = inputSchema.extend({
  platform: inputSchema.shape.platform.unwrap(),
  language: inputSchema.shape.language.unwrap(),
  tone: inputSchema.shape.tone.unwrap(),
});
export const brandVersionSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: brandKeySchema,
  version: z.number().int().positive(),
  context: brandContextSchema,
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  createdAt: z.iso.datetime(),
});
export const draftSchema = postSchema.extend({
  id: z.uuid(),
  revision: z.literal(1),
  status: z.literal('DRAFT'),
});
export const generationRecordSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: z.uuid(),
  brand: brandVersionSchema,
  input: storedInputSchema,
  metadata: generationResultSchema.shape.metadata,
  drafts: z.array(draftSchema).length(3),
});
export const generationRequestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: z.uuid(),
  brand: brandVersionSchema,
  input: storedInputSchema,
  draftIds: z.tuple([z.uuid(), z.uuid(), z.uuid()]),
  createdAt: z.iso.datetime(),
});
export const resultCheckpointSchema = z.strictObject({
  request: generationRequestSchema,
  result: generationResultSchema,
});
export type BrandVersion = z.infer<typeof brandVersionSchema>;
export type GenerationRecord = z.infer<typeof generationRecordSchema>;
export type GenerationRequest = z.infer<typeof generationRequestSchema>;
export type ResultCheckpoint = z.infer<typeof resultCheckpointSchema>;
