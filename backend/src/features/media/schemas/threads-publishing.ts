import { z } from 'zod';

export const threadsPublicationRecordSchema = z.strictObject({
  schemaVersion: z.literal(1),
  planId: z.uuid(),
  groupId: z.string().regex(/^media-[a-f0-9]{16}$/),
  brandId: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .nullable(),
  status: z.enum(['publishing', 'published', 'failed', 'uncertain']),
  authorizedAt: z.iso.datetime(),
  authorizedBy: z.literal('operator'),
  attemptCount: z.number().int().positive(),
  profileId: z.string().min(1).optional(),
  containerId: z.string().min(1).optional(),
  childContainerIds: z.array(z.string().min(1)),
  postId: z.string().min(1).optional(),
  postUrl: z.url().optional(),
  verification: z
    .strictObject({
      id: z.string().min(1),
      mediaType: z.string().min(1).optional(),
      permalink: z.url().optional(),
      text: z.string().optional(),
      timestamp: z.string().optional(),
      username: z.string().optional(),
    })
    .optional(),
  errorCode: z
    .enum([
      'PROVIDER_AUTH',
      'PROVIDER_QUOTA',
      'PROVIDER_REJECTED',
      'PROVIDER_INVALID_OUTPUT',
      'PROVIDER_UNAVAILABLE',
    ])
    .optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type ThreadsPublicationRecord = z.infer<typeof threadsPublicationRecordSchema>;
