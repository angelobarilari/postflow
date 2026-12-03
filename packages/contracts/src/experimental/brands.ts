import { z } from 'zod';

export const createBrandSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  context: z.strictObject({
    audience: z.string().trim().min(1).max(500),
    description: z.string().trim().min(1).max(1500),
  }),
});
export const brandIdSchema = z.uuid();
export const brandSchema = createBrandSchema.extend({
  id: z.uuid(),
  workspaceId: z.uuid(),
  version: z.number().int().positive(),
  createdAt: z.iso.datetime(),
});
export const brandListSchema = z.strictObject({ items: z.array(brandSchema) });
export type CreateBrand = z.infer<typeof createBrandSchema>;
