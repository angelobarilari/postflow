import { createHash } from 'node:crypto';
import { brandContextSchema, type BrandVersion } from '@postflow/contracts/brands';

export const contextHash = (context: BrandVersion['context']) =>
  createHash('sha256')
    .update(JSON.stringify(brandContextSchema.parse(context)))
    .digest('hex');
