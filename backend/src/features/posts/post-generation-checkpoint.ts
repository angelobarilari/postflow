import { resolve } from 'node:path';
import { postIdSchema } from '@postflow/contracts/posts';
import { readJson, writeJsonAtomic } from '../../infrastructure/files/json-file.ts';
import { withFileLock } from '../../infrastructure/files/file-lock.ts';
import { brandDirectory } from '../brands/brand-files.ts';
import {
  postGenerationRequestSchema,
  postGenerationCheckpointSchema,
  type PostGenerationRequest,
} from './schemas/post-generation.ts';
import type { InstagramResult } from '@postflow/contracts/editorial';
import { createPostRevision } from './post-rules.ts';
import { postRepository } from './post-repository.ts';
import { OperationError } from '../../lib/operation-error.ts';

export function postGenerationCheckpoint(stateDir: string) {
  const directory = (brandId: string) =>
    resolve(brandDirectory(stateDir, brandId), 'post-requests');
  return {
    async start(request: PostGenerationRequest) {
      const parsed = postGenerationRequestSchema.parse(request);
      await writeJsonAtomic(
        resolve(directory(parsed.brand.id), `${parsed.id}.request.json`),
        parsed,
      );
    },
    async save(request: PostGenerationRequest, result: InstagramResult) {
      const parsed = postGenerationCheckpointSchema.parse({ request, result });
      await writeJsonAtomic(
        resolve(directory(parsed.request.brand.id), `${parsed.request.id}.result.json`),
        parsed,
      );
    },
    async recover(brandId: string, id: string) {
      postIdSchema.parse(id);
      return withFileLock(resolve(directory(brandId), `${id}.lock`), async () => {
        const checkpoint = await readJson(
          resolve(directory(brandId), `${id}.result.json`),
          postGenerationCheckpointSchema,
        );
        if (!checkpoint)
          throw new OperationError(
            'CHECKPOINT_NOT_FOUND',
            'No saved Instagram response; do not repeat an uncertain provider call.',
          );
        const { request, result } = checkpoint;
        if (
          request.id !== id ||
          request.brand.id !== brandId ||
          result.copy.language !== request.selection.language ||
          result.metadata.language !== request.selection.language ||
          result.metadata.tone !== request.selection.tone
        )
          throw new OperationError(
            'LOCAL_DATA_INVALID',
            'Instagram checkpoint provenance is inconsistent.',
          );
        const post = createPostRevision(
          id,
          request.brand,
          result.copy,
          result.metadata.createdAt,
          undefined,
          {
            generation: {
              ...result.metadata,
              requestId: id,
              claims: result.claims,
              warnings: result.warnings,
            },
            editorial: request.selection,
          },
        );
        return postRepository(stateDir).commitGenerated(post);
      });
    },
  };
}
