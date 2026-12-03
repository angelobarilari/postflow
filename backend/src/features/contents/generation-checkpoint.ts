import { resolve } from 'node:path';
import { generationIdSchema } from '@postflow/contracts/drafts';
import {
  generationRequestSchema,
  resultCheckpointSchema,
  type GenerationRequest,
  type ResultCheckpoint,
} from './schemas/generation-checkpoint.ts';
import { readJson, writeJsonAtomic } from '../../infrastructure/files/json-file.ts';
import { withFileLock } from '../../infrastructure/files/file-lock.ts';
import { OperationError } from '../../lib/operation-error.ts';
import { brandDirectory } from '../brands/brand-files.ts';
import { draftRepository } from './draft-repository.ts';
import { brandRepository } from '../brands/brand-repository.ts';

export function generationCheckpoint(stateDir: string) {
  const directory = (brandId: string) => resolve(brandDirectory(stateDir, brandId), 'requests');
  return {
    async start(raw: GenerationRequest) {
      const request = generationRequestSchema.parse(raw);
      await writeJsonAtomic(
        resolve(directory(request.brand.id), `${request.id}.request.json`),
        request,
      );
    },
    async save(raw: ResultCheckpoint) {
      const checkpoint = resultCheckpointSchema.parse(raw);
      await writeJsonAtomic(
        resolve(directory(checkpoint.request.brand.id), `${checkpoint.request.id}.result.json`),
        checkpoint,
      );
    },
    async recover(brandId: string, id: string) {
      generationIdSchema.parse(id);
      await brandRepository(stateDir).get(brandId);
      return withFileLock(resolve(directory(brandId), `${id}.lock`), async () => {
        const checkpoint = await readJson(
          resolve(directory(brandId), `${id}.result.json`),
          resultCheckpointSchema,
        );
        if (!checkpoint)
          throw new OperationError(
            'CHECKPOINT_NOT_FOUND',
            'No saved response; do not repeat an uncertain provider request.',
          );
        const { request, result } = checkpoint;
        if (request.id !== id || request.brand.id !== brandId)
          throw new OperationError('LOCAL_DATA_INVALID', 'Invalid response checkpoint.');
        const record = {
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
        return draftRepository(stateDir).save(record);
      });
    },
  };
}
