import { resolve } from 'node:path';
import { postIdSchema } from '@postflow/contracts/posts';
import { brandDirectory } from '../brands/brand-files.ts';

export function postDirectory(stateDir: string, brandId: string, id: string): string {
  postIdSchema.parse(id);
  return resolve(brandDirectory(stateDir, brandId), 'posts', id);
}
