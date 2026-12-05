import { z } from 'zod';
import { inputSchema, generationMetadataSchema } from './generation.ts';
import { postCopySchema } from './post-copy.ts';

const editorialKey = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);
export const editorialConfigSchema = z.strictObject({
  pillars: z
    .array(
      z.strictObject({
        id: editorialKey,
        name: z.string().trim().min(1).max(80),
        topics: z.array(z.string().trim().min(1).max(500)).min(1).max(50),
      }),
    )
    .min(1)
    .max(20)
    .refine(
      (pillars) => new Set(pillars.map((pillar) => pillar.id)).size === pillars.length,
      'Pillar IDs must be unique',
    ),
  allowedUrls: z
    .array(
      z.url().refine((value) => {
        const url = new URL(value);
        return url.protocol === 'https:' && !url.username && !url.password;
      }, 'Only credential-free HTTPS URLs are allowed'),
    )
    .max(20)
    .default([]),
});
export const editorialSelectionSchema = z.strictObject({
  configSha256: z.string().regex(/^[a-f0-9]{64}$/),
  pillarId: editorialKey,
  topic: z.string().trim().min(1).max(500),
  language: inputSchema.shape.language.unwrap(),
  tone: inputSchema.shape.tone.unwrap(),
  allowedUrls: editorialConfigSchema.shape.allowedUrls.unwrap(),
});
export const editorialOptionsSchema = z.strictObject({
  language: inputSchema.shape.language,
  tone: inputSchema.shape.tone,
});
export const instagramOutputSchema = z.strictObject({
  copy: postCopySchema.extend({ language: postCopySchema.shape.language.unwrap() }),
  claims: z.array(z.string().trim().min(1).max(300)).max(10),
  warnings: z.array(z.string().trim().min(1).max(300)).max(10),
});
export const instagramMetadataSchema = generationMetadataSchema.extend({
  platform: z.literal('instagram'),
});
export const instagramResultSchema = instagramOutputSchema.extend({
  metadata: instagramMetadataSchema,
});
export const postProvenanceSchema = instagramMetadataSchema.extend({
  requestId: z.uuid(),
  claims: instagramOutputSchema.shape.claims,
  warnings: instagramOutputSchema.shape.warnings,
});
export type EditorialConfig = z.infer<typeof editorialConfigSchema>;
export type EditorialSelection = z.infer<typeof editorialSelectionSchema>;
export type EditorialOptions = z.infer<typeof editorialOptionsSchema>;
export type InstagramResult = z.infer<typeof instagramResultSchema>;
export type PostProvenance = z.infer<typeof postProvenanceSchema>;

export const editorialValidationSchema = z.strictObject({
  policyVersion: z.string(),
  checkedAt: z.iso.datetime(),
  passed: z.boolean(),
  humanFactReviewRequired: z.literal(true),
  issues: z.array(
    z.strictObject({
      code: z.string(),
      severity: z.enum(['ERROR', 'WARNING']),
      message: z.string(),
    }),
  ),
});
export type EditorialValidation = z.infer<typeof editorialValidationSchema>;
