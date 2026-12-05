import { postsResponseJsonSchema } from './schemas/completion.ts';
import {
  outputSchema,
  generationResultSchema,
  type GenerationInput,
} from '@postflow/contracts/generation';
import { buildMessages, PROMPT_VERSION } from '../../features/contents/build-messages.ts';
import { MODEL } from '../../config/limits.ts';
import { OperationError } from '../../lib/operation-error.ts';
import { requestJsonCompletion } from './request-completion.ts';

export async function generate(
  input: GenerationInput,
  apiKey: string,
  fetcher: typeof fetch = fetch,
) {
  const completion = await requestJsonCompletion(
    { messages: buildMessages(input), name: 'social_posts', schema: postsResponseJsonSchema },
    apiKey,
    fetcher,
  );
  return readCompletion(completion, input);
}

function readCompletion(
  completion: Awaited<ReturnType<typeof requestJsonCompletion>>,
  input: GenerationInput,
) {
  // Never print a raw provider response: it may echo sensitive inputs.
  try {
    const result = outputSchema.parse(completion.content);
    const unique = new Set(
      result.posts.map((post) => post.body.toLowerCase().replace(/\s+/g, ' ').trim()),
    );
    if (unique.size !== result.posts.length)
      throw new OperationError('PROVIDER_INVALID_OUTPUT', 'Duplicate suggestions rejected.');
    return generationResultSchema.parse({
      ...result,
      metadata: {
        provider: 'groq',
        model: MODEL,
        promptVersion: PROMPT_VERSION,
        language: input.language,
        tone: input.tone,
        platform: input.platform,
        simulated: false,
        requiresHumanReview: true,
        usage: completion.usage,
        createdAt: new Date().toISOString(),
      },
    });
  } catch {
    throw new OperationError('PROVIDER_INVALID_OUTPUT', 'Provider output failed validation.');
  }
}
