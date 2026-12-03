import { Hono } from 'hono';
import type { AppEnvironment } from '../../../config/environment.ts';
import { brandRepository } from '../brand-repository.ts';
import { brandListSchema } from '@postflow/contracts/experimental/brands';

export const listBrands = new Hono<AppEnvironment>().get('/', async (c) => {
  const items = await brandRepository(c.env.DB).list(c.get('workspaceId'));
  return c.json(brandListSchema.parse({ items }));
});
