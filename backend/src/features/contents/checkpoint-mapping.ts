import type { GenerationRecord } from '@postflow/contracts/drafts';
import type { ResultCheckpoint } from './schemas/generation-checkpoint.ts';
import { OperationError } from '../../lib/operation-error.ts';

export function materializeCheckpoint(
  checkpoint: ResultCheckpoint,
  brandId: string,
  id: string,
): GenerationRecord {
  const { request, result } = checkpoint;
  if (request.id !== id || request.brand.id !== brandId)
    throw new OperationError('LOCAL_DATA_INVALID', 'Invalid response checkpoint.');
  return {
    schemaVersion: 1 as const,
    id,
    brand: request.brand,
    input: request.input,
    metadata: result.metadata,
    drafts: result.posts.map((post, index) => ({
      ...post,
      id: request.draftIds[index]!,
      revision: 1 as const,
      status: 'DRAFT' as const,
    })),
  };
}
