import { randomUUID } from 'node:crypto';
import {
  editorialConfigSchema,
  editorialOptionsSchema,
  instagramResultSchema,
  type EditorialSelection,
  type InstagramResult,
} from '@postflow/contracts/editorial';
import type { BrandVersion } from '@postflow/contracts/brands';
import { brandRepository } from '../brands/brand-repository.ts';
import { postRepository } from './post-repository.ts';
import { selectEditorialTopic } from './editorial-planner.ts';
import { postGenerationRequestSchema } from './schemas/post-generation.ts';
import { postGenerationCheckpoint } from './post-generation-checkpoint.ts';
import { withBudget } from '../usage/file-budget.ts';
import { MAX_OUTPUT_TOKENS } from '../../config/limits.ts';
import { buildPostMessages } from './build-post-messages.ts';
import { OperationError } from '../../lib/operation-error.ts';

type InstagramProvider = (
  brand: BrandVersion['context'],
  selection: EditorialSelection,
) => Promise<InstagramResult>;

export async function planPost(
  stateDir: string,
  brandId: string,
  raw: unknown,
  options: unknown = {},
) {
  await brandRepository(stateDir).get(brandId);
  return selectEditorialTopic(
    editorialConfigSchema.parse(raw),
    await postRepository(stateDir).list(brandId),
    editorialOptionsSchema.parse(options),
  );
}

export async function generatePost(
  stateDir: string,
  brandId: string,
  raw: unknown,
  options: unknown,
  provider: InstagramProvider,
) {
  const config = editorialConfigSchema.parse(raw),
    settings = editorialOptionsSchema.parse(options);
  const brand = await brandRepository(stateDir).get(brandId);
  const preview = await planPost(stateDir, brandId, config, settings);
  const estimate =
    Buffer.byteLength(
      JSON.stringify(buildPostMessages(brand.context, { ...preview, topic: 'x'.repeat(500) })),
    ) +
    2048 +
    MAX_OUTPUT_TOKENS;
  const checkpoint = postGenerationCheckpoint(stateDir);
  let savedId: string | undefined;
  try {
    // Hold the existing generation/budget lock through local materialization so
    // the next generated plan observes this post before consuming another call.
    return await withBudget(stateDir, estimate, async () => {
      const selection = await planPost(stateDir, brandId, config, settings);
      const request = postGenerationRequestSchema.parse({
        schemaVersion: 1,
        id: randomUUID(),
        brand,
        selection,
        createdAt: new Date().toISOString(),
      });
      await checkpoint.start(request);
      const result = instagramResultSchema.parse(await provider(brand.context, selection));
      if (
        result.copy.language !== selection.language ||
        result.metadata.language !== selection.language ||
        result.metadata.tone !== selection.tone
      )
        throw new OperationError(
          'PROVIDER_INVALID_OUTPUT',
          'Instagram result does not match the planned language/tone.',
        );
      await checkpoint.save(request, result);
      savedId = request.id;
      return checkpoint.recover(brandId, request.id);
    });
  } catch (error) {
    if (savedId && !(error instanceof OperationError && error.code === 'LOCAL_USAGE_INVALID'))
      throw new OperationError(
        'WRITE_INCOMPLETE',
        `Saved Instagram response needs local recovery or editorial inspection: ${savedId}`,
      );
    throw error;
  }
}
