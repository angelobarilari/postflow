import { Hono } from 'hono';
import type { AppEnvironment } from '../../../config/environment.ts';

export const getHealth = new Hono<AppEnvironment>().get('/health', (c) => c.json({ status: 'ok' }));
