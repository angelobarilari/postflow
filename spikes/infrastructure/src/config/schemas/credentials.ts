import { z } from 'zod';

export const credentialsSchema = z
  .array(
    z.strictObject({
      token: z.string().min(32),
      workspaceId: z.uuid(),
    }),
  )
  .min(1);
