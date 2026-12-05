import {
  instagramResultSchema,
  instagramOutputSchema,
  type EditorialSelection,
} from '@postflow/contracts/editorial';
import type { BrandVersion } from '@postflow/contracts/brands';
import {
  buildPostMessages,
  POST_PROMPT_VERSION,
} from '../../features/posts/build-post-messages.ts';
import { MODEL } from '../../config/limits.ts';
import { OperationError } from '../../lib/operation-error.ts';
import { requestJsonCompletion } from './request-completion.ts';
import { instagramResponseJsonSchema } from './schemas/instagram.ts';

export async function generateInstagram(
  brand: BrandVersion['context'],
  selection: EditorialSelection,
  apiKey: string,
  fetcher: typeof fetch = fetch,
) {
  const completion = await requestJsonCompletion(
    {
      messages: buildPostMessages(brand, selection),
      name: 'instagram_post',
      schema: instagramResponseJsonSchema,
    },
    apiKey,
    fetcher,
  );
  try {
    const result = instagramOutputSchema.parse(completion.content);
    if (result.copy.language !== selection.language) throw new Error('Language mismatch.');
    return instagramResultSchema.parse({
      ...result,
      metadata: {
        provider: 'groq',
        model: MODEL,
        promptVersion: POST_PROMPT_VERSION,
        language: selection.language,
        tone: selection.tone,
        platform: 'instagram',
        simulated: false,
        requiresHumanReview: true,
        usage: completion.usage,
        createdAt: new Date().toISOString(),
      },
    });
  } catch {
    throw new OperationError('PROVIDER_INVALID_OUTPUT', 'Instagram output failed validation.');
  }
}
