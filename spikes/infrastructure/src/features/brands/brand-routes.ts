import { Hono } from 'hono';
import type { AppEnvironment } from '../../config/environment.ts';
import { createBrand } from './routes/create-brand.ts';
import { listBrands } from './routes/list-brands.ts';
import { getBrand } from './routes/get-brand.ts';

export const brandRoutes = new Hono<AppEnvironment>()
  .route('/', createBrand)
  .route('/', listBrands)
  .route('/', getBrand);
