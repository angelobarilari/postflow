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

export const revisionNumberSchema = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
export const revisionHashSchema = z.string().regex(/^[a-f0-9]{64}$/);
export const draftApprovalSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: draftIdSchema,
  brandId: brandVersionSchema.shape.id,
  generationId: generationIdSchema,
  revision: revisionNumberSchema,
  sha256: revisionHashSchema,
  approvedAt: z.iso.datetime(),
});
export const draftViewSchema = postSchema.extend({
  id: draftIdSchema,
  revision: revisionNumberSchema,
  status: z.enum(['DRAFT', 'APPROVED']),
  generationId: generationIdSchema,
  brand: brandVersionSchema,
  input: storedInputSchema,
  metadata: generationResultSchema.shape.metadata,
  revisedAt: z.iso.datetime(),
  approval: draftApprovalSchema.optional(),
});
export const draftEditSchema = postSchema.extend({ expectedRevision: revisionNumberSchema });
export const draftExportSchema = z.strictObject({
  schemaVersion: z.literal(1),
  exportId: z.uuid(),
  exportedAt: z.iso.datetime(),
  requiresHumanReview: z.boolean(),
  draft: draftViewSchema,
});
export type DraftApproval = z.infer<typeof draftApprovalSchema>;
export type DraftEdit = z.infer<typeof draftEditSchema>;
export type DraftView = z.infer<typeof draftViewSchema>;
export type DraftExport = z.infer<typeof draftExportSchema>;
