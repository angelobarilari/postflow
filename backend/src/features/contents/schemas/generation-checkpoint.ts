import { z } from 'zod';
import { brandVersionSchema } from '@postflow/contracts/brands';
import {
  generationIdSchema,
  draftIdSchema,
  generationRecordSchema,
} from '@postflow/contracts/drafts';
import { generationResultSchema } from '@postflow/contracts/generation';

export const generationRequestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: generationIdSchema,
  brand: brandVersionSchema,
  input: generationRecordSchema.shape.input,
  draftIds: z.tuple([draftIdSchema, draftIdSchema, draftIdSchema]),
  createdAt: z.iso.datetime(),
});
export const resultCheckpointSchema = z.strictObject({
  request: generationRequestSchema,
  result: generationResultSchema,
});
export type GenerationRequest = z.infer<typeof generationRequestSchema>;
export type ResultCheckpoint = z.infer<typeof resultCheckpointSchema>;
