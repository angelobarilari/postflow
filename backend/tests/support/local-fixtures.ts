import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import type { GenerationInput, GenerationResult } from '@postflow/contracts/generation';
import { MODEL } from '../../src/config/limits.ts';
import { PROMPT_VERSION } from '../../src/features/contents/build-messages.ts';

export const stateDirectory = () =>
  fileURLToPath(new URL(`../../../.postflow/backend-tests/${randomUUID()}/`, import.meta.url));
export const context = {
  name: 'Synthetic brand',
  audience: 'Test readers',
  context: 'Educational test content',
  confirmedProductClaims: [],
};
/** Synthetic provider result for local tests only. The CLI has no simulated generation mode. */
export async function syntheticProvider(input: GenerationInput): Promise<GenerationResult> {
  return {
    posts: [
      'Plan your next step.',
      'Check upcoming commitments.',
      'Expected income is not received cash.',
    ].map((body) => ({ body, claims: [], warnings: [] })),
    metadata: {
      provider: 'groq',
      model: MODEL,
      promptVersion: PROMPT_VERSION,
      language: input.language,
      tone: input.tone,
      platform: input.platform,
      simulated: false,
      requiresHumanReview: true,
      usage: { prompt_tokens: 200, completion_tokens: 100, total_tokens: 300 },
      createdAt: new Date().toISOString(),
    },
  };
}
