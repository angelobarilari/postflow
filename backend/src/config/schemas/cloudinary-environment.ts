import { z } from 'zod';

export const cloudinaryEnvironmentSchema = z.object({
  CLOUDINARY_CLOUD_NAME: z
    .string()
    .trim()
    .min(1)
    .regex(/^[A-Za-z0-9_-]+$/),
  CLOUDINARY_API_KEY: z.string().trim().min(1),
  CLOUDINARY_API_SECRET: z.string().trim().min(1),
});

export type CloudinaryEnvironment = z.infer<typeof cloudinaryEnvironmentSchema>;
