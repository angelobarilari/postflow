import { z } from 'zod';
import { artInputSchema } from './art.ts';
import { brandVersionSchema } from './brands.ts';
import { revisionNumberSchema, revisionHashSchema } from './drafts.ts';

export const postIdSchema = z.uuid();
/** Conservative local copy policy; not a claim of verified Instagram API limits. */
export const postCopySchema = z.strictObject({
  language: artInputSchema.shape.language,
  caption: z.string().trim().min(1).max(2000),
  art: artInputSchema.omit({ brand: true, language: true }),
});
export const postRevisionSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: postIdSchema,
  platform: z.literal('instagram'),
  source: z.literal('MANUAL'),
  revision: revisionNumberSchema,
  brand: brandVersionSchema,
  copy: postCopySchema.extend({ language: artInputSchema.shape.language.unwrap() }),
  createdAt: z.iso.datetime(),
  previousSha256: revisionHashSchema.optional(),
  sha256: revisionHashSchema,
});
export const mediaFileSchema = z.strictObject({
  bytes: z.number().int().positive(),
  sha256: revisionHashSchema,
});
export const postRenderSchema = z.strictObject({
  schemaVersion: z.literal(1),
  postId: postIdSchema,
  brandId: brandVersionSchema.shape.id,
  revision: revisionNumberSchema,
  revisionSha256: revisionHashSchema,
  templateVersion: z.string().min(1),
  input: artInputSchema.extend({ language: artInputSchema.shape.language.unwrap() }),
  width: z.literal(1080),
  height: z.literal(1350),
  renderedAt: z.iso.datetime(),
  elapsedMs: z.number().int().nonnegative(),
  runtime: z.string().min(1),
  sharpVersions: z.record(z.string(), z.string()),
  font: z.literal('Arial (host-installed)'),
  officialBrandArtwork: z.literal(false),
  files: z.strictObject({ png: mediaFileSchema, jpeg: mediaFileSchema }),
});
export const postApprovalSchema = z.strictObject({
  schemaVersion: z.literal(1),
  postId: postIdSchema,
  brandId: brandVersionSchema.shape.id,
  revision: revisionNumberSchema,
  revisionSha256: revisionHashSchema,
  renderSha256: revisionHashSchema,
  approvedAt: z.iso.datetime(),
});
export const completePostSchema = z.strictObject({
  post: postRevisionSchema,
  status: z.enum(['DRAFT', 'RENDERED', 'APPROVED']),
  render: postRenderSchema.optional(),
  approval: postApprovalSchema.optional(),
});
export const completePostExportSchema = z.strictObject({
  schemaVersion: z.literal(1),
  exportId: z.uuid(),
  exportedAt: z.iso.datetime(),
  requiresHumanReview: z.boolean(),
  content: completePostSchema,
});
export type PostCopy = z.infer<typeof postCopySchema>;
export type PostRevision = z.infer<typeof postRevisionSchema>;
export type PostRender = z.infer<typeof postRenderSchema>;
export type PostApproval = z.infer<typeof postApprovalSchema>;
export type CompletePost = z.infer<typeof completePostSchema>;
export type CompletePostExport = z.infer<typeof completePostExportSchema>;
