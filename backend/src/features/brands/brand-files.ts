import { resolve } from 'node:path';
import { brandKeySchema } from '@postflow/contracts/library';
import { OperationError } from '../../lib/operation-error.ts';

export function brandDirectory(stateDir: string, id: string) {
  const parsed = brandKeySchema.safeParse(id);
  if (!parsed.success) throw new OperationError('INVALID_INPUT', 'Invalid brand identifier.');
  return resolve(stateDir, 'library/brands', parsed.data);
}
