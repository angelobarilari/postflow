import type { GenerationRecord } from '@postflow/contracts/drafts';
import { contextHash } from '../brands/brand-context.ts';
import { OperationError } from '../../lib/operation-error.ts';

export function validateDraftRecord(record: GenerationRecord, brandId: string, id: string) {
  if (
    record.id !== id ||
    record.brand.id !== brandId ||
    record.brand.sha256 !== contextHash(record.brand.context) ||
    contextHash(record.input.brand) !== record.brand.sha256 ||
    record.metadata.language !== record.input.language ||
    record.metadata.tone !== record.input.tone ||
    new Set(record.drafts.map((draft) => draft.id)).size !== 3
  )
    throw new OperationError('LOCAL_DATA_INVALID', 'Draft provenance is inconsistent.');
  return record;
}
