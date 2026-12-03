import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { createBrandSchema } from '@postflow/contracts/experimental/brands';
import type { AppEnvironment } from '../../../config/environment.ts';
import { MAX_BODY_BYTES } from '../../../config/limits.ts';
import { brandRepository } from '../brand-repository.ts';

export const createBrand = new Hono<AppEnvironment>();
createBrand.use(
  '/',
  bodyLimit({
    maxSize: MAX_BODY_BYTES,
    onError: (c) =>
      c.json({ code: 'TOO_LARGE', message: 'Input too large', requestId: c.get('requestId') }, 413),
  }),
);
createBrand.post('/', async (c) => {
  let raw: unknown;
  try {
    raw = await c.req.json();
  } catch {
    raw = null;
  }
  const input = createBrandSchema.safeParse(raw);
  if (!input.success)
    return c.json(
      { code: 'INVALID_INPUT', message: 'Invalid brand input', requestId: c.get('requestId') },
      422,
    );
  return c.json(await brandRepository(c.env.DB).create(c.get('workspaceId'), input.data), 201);
});
