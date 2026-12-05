import { z } from 'zod';
import { brandContextSchema } from '@postflow/contracts/brands';
import { postCopySchema } from '@postflow/contracts/posts';

export const editorialSampleSchema = z.strictObject({
  brand: brandContextSchema,
  posts: z
    .array(postCopySchema)
    .length(10)
    .refine(
      (posts) =>
        posts.some((post) => post.language === 'en') &&
        posts.some((post) => post.language === 'pt-BR'),
      'Include both EN and pt-BR',
    ),
});
