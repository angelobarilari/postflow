import { brandVersionSchema, type BrandVersion } from '@postflow/contracts/brands';
import { contextHash } from './brand-context.ts';
import { OperationError } from '../../lib/operation-error.ts';

export function validateBrandVersion(
  record: BrandVersion | undefined,
  id: string,
  version: number,
): BrandVersion {
  if (
    !record ||
    record.id !== id ||
    record.version !== version ||
    record.sha256 !== contextHash(record.context)
  )
    throw new OperationError('LOCAL_DATA_INVALID', 'Brand snapshot is inconsistent.');
  return record;
}

export function createBrandVersion(
  id: string,
  context: BrandVersion['context'],
  previous: BrandVersion | undefined,
  sha256: string,
  createdAt: string,
): BrandVersion {
  return brandVersionSchema.parse({
    schemaVersion: 1,
    id,
    version: (previous?.version ?? 0) + 1,
    context,
    sha256,
    createdAt,
  });
}
