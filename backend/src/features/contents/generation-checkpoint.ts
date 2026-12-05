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
import { draftReviewRepository } from './draft-review-repository.ts';
import { draftRepository } from './draft-repository.ts';
import { materializeCheckpoint } from './checkpoint-mapping.ts';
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
        const record = materializeCheckpoint(checkpoint, brandId, id);
        return withFileLock(
          resolve(brandDirectory(stateDir, brandId), 'threads.lock'),
          async () => {
            await draftReviewRepository(stateDir).assertUniqueBodies(brandId, record.drafts);
            return draftRepository(stateDir).save(record);
          },
        );
      });
    },
  };
}
