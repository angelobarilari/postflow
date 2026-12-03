import { randomUUID } from 'node:crypto';
import {
  inputSchema,
  generationResultSchema,
  type GenerationResult,
} from '@postflow/contracts/generation';
import { generationRequestSchema } from './schemas/generation-checkpoint.ts';
import { brandRepository } from '../brands/brand-repository.ts';
import { buildMessages } from './build-messages.ts';
import { withBudget } from '../usage/file-budget.ts';
import { MAX_OUTPUT_TOKENS } from '../../config/limits.ts';
import { generationCheckpoint } from './generation-checkpoint.ts';
import { OperationError } from '../../lib/operation-error.ts';

type TextProvider = (input: ReturnType<typeof inputSchema.parse>) => Promise<GenerationResult>;
export async function generateDrafts(
  stateDir: string,
  brandId: string,
  parameters: { topic: string; tone?: string; language?: string },
  provider: TextProvider,
) {
  const brand = await brandRepository(stateDir).get(brandId);
  const input = inputSchema.parse({ ...parameters, brand: brand.context });
  const request = generationRequestSchema.parse({
    schemaVersion: 1,
    id: randomUUID(),
    brand,
    input,
    draftIds: [randomUUID(), randomUUID(), randomUUID()],
    createdAt: new Date().toISOString(),
  });
  const checkpoints = generationCheckpoint(stateDir);
  const reserved =
    Buffer.byteLength(JSON.stringify(buildMessages(input))) + 2048 + MAX_OUTPUT_TOKENS;
  await withBudget(stateDir, reserved, async () => {
    await checkpoints.start(request);
    const result = generationResultSchema.parse(await provider(input));
    if (result.metadata.language !== input.language || result.metadata.tone !== input.tone)
      throw new OperationError(
        'PROVIDER_INVALID_OUTPUT',
        'Provider metadata does not match request.',
      );
    await checkpoints.save({ request, result });
  });
  try {
    return await checkpoints.recover(brandId, request.id);
  } catch {
    throw new OperationError(
      'WRITE_INCOMPLETE',
      `Saved response needs local recovery: ${request.id}`,
    );
  }
}
