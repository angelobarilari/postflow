import { Hono } from 'hono';
import type { AppEnvironment } from './config/environment.ts';
import { authenticate } from './middleware/authenticate.ts';
import { requestContext } from './middleware/request-context.ts';
import { brandRoutes } from './features/brands/brand-routes.ts';
import { getHealth } from './features/system/routes/get-health.ts';

export const app = new Hono<AppEnvironment>();
app.use('*', requestContext);
app.route('/v1', getHealth);
app.use('/v1/brands', authenticate);
app.use('/v1/brands/*', authenticate);
app.route('/v1/brands', brandRoutes);
app.notFound((c) =>
  c.json({ code: 'NOT_FOUND', message: 'Route not found', requestId: c.get('requestId') }, 404),
);
app.onError((_error, c) =>
  c.json({ code: 'INTERNAL_ERROR', message: 'Request failed', requestId: c.get('requestId') }, 500),
);
