import { Hono } from 'hono';
import { brandIdSchema } from '@postflow/contracts/experimental/brands';
import type { AppEnvironment } from '../../../config/environment.ts';
import { brandRepository } from '../brand-repository.ts';

export const getBrand = new Hono<AppEnvironment>().get('/:id', async (c) => {
  const id = brandIdSchema.safeParse(c.req.param('id'));
  const brand = id.success
    ? await brandRepository(c.env.DB).get(c.get('workspaceId'), id.data)
    : undefined;
  if (!brand)
    return c.json(
      { code: 'NOT_FOUND', message: 'Brand not found', requestId: c.get('requestId') },
      404,
    );
  return c.json(brand);
});
