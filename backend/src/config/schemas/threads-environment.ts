import { z } from 'zod';

export const threadsEnvironmentSchema = z.object({
  THREADS_ACCESS_TOKEN: z.string().trim().min(1),
  THREADS_ID: z.string().trim().min(1),
  THREADS_SECRET_KEY: z.string().trim().min(1),
});

export type ThreadsEnvironment = z.infer<typeof threadsEnvironmentSchema>;
