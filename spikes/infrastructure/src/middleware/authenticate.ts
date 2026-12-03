import { timingSafeEqual } from 'node:crypto';
import type { MiddlewareHandler } from 'hono';
import type { AppEnvironment } from '../config/environment.ts';
import { credentialsSchema } from '../config/schemas/credentials.ts';

export const authenticate: MiddlewareHandler<AppEnvironment> = async (c, next) => {
  let raw: unknown;
  try {
    raw = JSON.parse(c.env.ADMIN_CREDENTIALS);
  } catch {
    raw = null;
  }
  const configured = credentialsSchema.safeParse(raw);
  if (!configured.success)
    return c.json(
      { code: 'NOT_CONFIGURED', message: 'Credentials unavailable', requestId: c.get('requestId') },
      503,
    );
  const header = c.req.header('Authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const bytes = new TextEncoder().encode(token);
  const credential = configured.data.find((candidate) => {
    const expected = new TextEncoder().encode(candidate.token);
    return bytes.byteLength === expected.byteLength && timingSafeEqual(bytes, expected);
  });
  if (!credential)
    return c.json(
      { code: 'UNAUTHORIZED', message: 'Authentication required', requestId: c.get('requestId') },
      401,
    );
  c.set('workspaceId', credential.workspaceId);
  await next();
};
