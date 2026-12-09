import { z } from 'zod';

export const cloudinaryUploadResponseSchema = z.object({
  public_id: z.string().min(1),
  secure_url: z.url().refine((url) => url.startsWith('https://')),
  bytes: z.number().int().nonnegative(),
  resource_type: z.enum(['image', 'video']),
});
