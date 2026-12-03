import { z } from 'zod';
import { postSchema } from '@postflow/contracts/generation';
import {
  draftIdSchema,
  generationIdSchema,
  revisionNumberSchema,
  revisionHashSchema,
} from '@postflow/contracts/drafts';
import { brandKeySchema } from '@postflow/contracts/brands';

export const storedRevisionSchema = postSchema.extend({
  schemaVersion: z.literal(1),
  id: draftIdSchema,
  brandId: brandKeySchema,
  generationId: generationIdSchema,
  revision: revisionNumberSchema.min(2),
  previousSha256: revisionHashSchema,
  sha256: revisionHashSchema,
  createdAt: z.iso.datetime(),
});
export type StoredRevision = z.infer<typeof storedRevisionSchema>;
