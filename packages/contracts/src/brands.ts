import { z } from 'zod';

export const brandContextSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  audience: z.string().trim().min(1).max(500),
  context: z.string().trim().min(1).max(1500),
  confirmedProductClaims: z.array(z.string().min(1).max(300)).max(10),
});

export const brandKeySchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);
export const brandVersionSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: brandKeySchema,
  version: z.number().int().positive(),
  context: brandContextSchema,
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  createdAt: z.iso.datetime(),
});
export type BrandVersion = z.infer<typeof brandVersionSchema>;
