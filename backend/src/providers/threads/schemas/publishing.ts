import { z } from 'zod';

export const threadsProfileSchema = z.strictObject({
  id: z.string().min(1),
  username: z.string().min(1).optional(),
});

export const threadsContainerSchema = z.strictObject({
  id: z.string().min(1),
});

export const threadsPostSchema = z.strictObject({
  id: z.string().min(1),
  media_type: z.string().min(1).optional(),
  permalink: z.url().optional(),
  text: z.string().optional(),
  timestamp: z.string().optional(),
  username: z.string().optional(),
});
