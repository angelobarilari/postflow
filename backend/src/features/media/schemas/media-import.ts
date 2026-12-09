import { z } from 'zod';

export const mediaKindSchema = z.enum(['image', 'video']);
export const publicationDestinationSchema = z.enum(['instagram', 'threads', 'linkedin']);
export const markPublishedInputSchema = z.strictObject({
  destination: publicationDestinationSchema,
  postId: z.string().trim().min(1).optional(),
  postUrl: z.url().optional(),
});
export const mediaAssetPlanSchema = z.strictObject({
  order: z.number().int().positive(),
  fileName: z.string().min(1),
  relativePath: z
    .string()
    .min(1)
    .refine((path) => !path.split(/[\\/]/).includes('..')),
  sizeBytes: z.number().int().nonnegative(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  mediaKind: mediaKindSchema,
});
export const mediaGroupPlanSchema = z.strictObject({
  id: z.string().regex(/^media-[a-f0-9]{16}$/),
  label: z.string().min(1),
  sourceKind: z.enum(['directory', 'filename_sequence', 'single_file']),
  assets: z.array(mediaAssetPlanSchema).min(1),
  issues: z.array(z.string()),
});
export const mediaImportPlanSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: z.uuid(),
  createdAt: z.iso.datetime(),
  sourceDirectory: z.string().min(1),
  brandId: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .nullable(),
  ignoredFiles: z.array(z.string()),
  groups: z.array(mediaGroupPlanSchema),
});
export const uploadedMediaAssetSchema = z.strictObject({
  order: z.number().int().positive(),
  fileName: z.string().min(1),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  status: z.enum(['pending', 'uploading', 'uploaded', 'failed', 'uncertain']),
  publicId: z.string().min(1).optional(),
  secureUrl: z
    .url()
    .refine((url) => url.startsWith('https://'))
    .optional(),
  bytes: z.number().int().nonnegative().optional(),
  errorCode: z.enum(['MEDIA_UPLOAD_FAILED', 'MEDIA_UPLOAD_UNCERTAIN']).optional(),
});
export const mediaUploadRecordSchema = z.strictObject({
  schemaVersion: z.literal(1),
  groupId: z.string().regex(/^media-[a-f0-9]{16}$/),
  planId: z.uuid(),
  brandId: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .nullable(),
  status: z.enum(['uploading', 'uploaded', 'failed', 'uncertain']),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  assets: z.array(uploadedMediaAssetSchema).min(1),
});
const publicationStatusSchema = z.strictObject({
  status: z.enum(['published', 'failed', 'uncertain']),
  recordedAt: z.iso.datetime(),
  recordedBy: z.literal('operator'),
  postId: z.string().min(1).optional(),
  postUrl: z.url().optional(),
});
export const mediaGroupCatalogRecordSchema = z.strictObject({
  schemaVersion: z.literal(1),
  groupId: z.string().regex(/^media-[a-f0-9]{16}$/),
  label: z.string().min(1),
  brandId: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .nullable(),
  assets: z
    .array(
      z.strictObject({
        order: z.number().int().positive(),
        fileName: z.string().min(1),
        sha256: z.string().regex(/^[a-f0-9]{64}$/),
      }),
    )
    .min(1),
  destinations: z.strictObject({
    instagram: publicationStatusSchema.optional(),
    threads: publicationStatusSchema.optional(),
    linkedin: publicationStatusSchema.optional(),
  }),
  updatedAt: z.iso.datetime(),
});

export type MediaKind = z.infer<typeof mediaKindSchema>;
export type MediaAssetPlan = z.infer<typeof mediaAssetPlanSchema>;
export type MediaGroupPlan = z.infer<typeof mediaGroupPlanSchema>;
export type MediaImportPlan = z.infer<typeof mediaImportPlanSchema>;
export type MediaUploadRecord = z.infer<typeof mediaUploadRecordSchema>;
export type MediaGroupCatalogRecord = z.infer<typeof mediaGroupCatalogRecordSchema>;
export type PublicationDestination = z.infer<typeof publicationDestinationSchema>;
