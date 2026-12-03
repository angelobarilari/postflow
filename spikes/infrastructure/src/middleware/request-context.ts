import type { MiddlewareHandler } from 'hono';
import type { AppEnvironment } from '../config/environment.ts';

export const requestContext: MiddlewareHandler<AppEnvironment> = async (c, next) => {
  c.set('requestId', crypto.randomUUID());
  await next();
  c.header('Cache-Control', 'no-store');
  c.header('X-Request-Id', c.get('requestId'));
};
