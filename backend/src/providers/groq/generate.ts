import { z } from 'zod';
import {
  outputSchema,
  generationResultSchema,
  type GenerationInput,
} from '@postflow/contracts/generation';
import { buildMessages, PROMPT_VERSION } from '../../features/contents/build-messages.ts';
import { MODEL, MAX_OUTPUT_TOKENS } from '../../config/limits.ts';
import { OperationError } from '../../lib/operation-error.ts';

export async function generate(
  input: GenerationInput,
  apiKey: string,
  fetcher: typeof fetch = fetch,
) {
  let response: Response;
  try {
    response = await fetcher('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(45_000),
      body: JSON.stringify({
        model: MODEL,
        messages: buildMessages(input),
        max_completion_tokens: MAX_OUTPUT_TOKENS,
        reasoning_effort: 'low',
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'social_posts',
            strict: true,
            schema: {
              type: 'object',
              additionalProperties: false,
              required: ['posts'],
              properties: {
                posts: {
                  type: 'array',
                  items: {
                    type: 'object',
                    additionalProperties: false,
                    required: ['body', 'claims', 'warnings'],
                    properties: {
                      body: { type: 'string' },
                      claims: { type: 'array', items: { type: 'string' } },
                      warnings: { type: 'array', items: { type: 'string' } },
                    },
                  },
                },
              },
            },
          },
        },
      }),
    });
  } catch {
    throw new OperationError(
      'PROVIDER_UNAVAILABLE',
      'Provider unavailable or timed out. No automatic retry; reserved usage is retained.',
    );
  }
  if (!response.ok) {
    if (response.status === 429)
      throw new OperationError(
        'PROVIDER_QUOTA',
        'Groq quota/rate limit reached (429). Generation paused; no retry or paid fallback.',
      );
    if (response.status === 401 || response.status === 403)
      throw new OperationError('PROVIDER_AUTH', 'Provider authentication failed.');
    throw new OperationError(
      'PROVIDER_REJECTED',
      `Groq request failed (HTTP ${response.status}). No retry. Check account/model configuration.`,
    );
  }
  // Never print a raw provider response: it may echo sensitive inputs.
  try {
    const envelope = z
      .object({
        choices: z
          .array(
            z.object({
              finish_reason: z.string(),
              message: z.object({ content: z.string().nullable() }),
            }),
          )
          .min(1),
        usage: z.object({
          prompt_tokens: z.number().int().nonnegative(),
          completion_tokens: z.number().int().nonnegative(),
          total_tokens: z.number().int().nonnegative(),
        }),
      })
      .parse(await response.json());
    const choice = envelope.choices[0]!;
    if (choice.finish_reason !== 'stop' || !choice.message.content)
      throw new OperationError(
        'PROVIDER_INVALID_OUTPUT',
        'Provider did not return a complete draft.',
      );
    const result = outputSchema.parse(JSON.parse(choice.message.content));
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
        usage: envelope.usage,
        createdAt: new Date().toISOString(),
      },
    });
  } catch {
    throw new OperationError('PROVIDER_INVALID_OUTPUT', 'Provider output failed validation.');
  }
}
