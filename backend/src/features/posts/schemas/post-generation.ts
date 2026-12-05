import { z } from 'zod';
import { brandVersionSchema } from '@postflow/contracts/brands';
import { editorialSelectionSchema, instagramResultSchema } from '@postflow/contracts/editorial';

export const postGenerationRequestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: z.uuid(),
  brand: brandVersionSchema,
  selection: editorialSelectionSchema,
  createdAt: z.iso.datetime(),
});
export const postGenerationCheckpointSchema = z.strictObject({
  request: postGenerationRequestSchema,
  result: instagramResultSchema,
});
export type PostGenerationRequest = z.infer<typeof postGenerationRequestSchema>;
