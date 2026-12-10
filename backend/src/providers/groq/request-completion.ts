import { completionEnvelopeSchema } from './schemas/completion.ts';
import { MODEL, MAX_OUTPUT_TOKENS } from '../../config/limits.ts';
import { OperationError } from '../../lib/operation-error.ts';

type CompletionRequest = {
  messages: { role: string; content: string }[];
  name: string;
  schema: object;
};

export async function requestJsonCompletion(
  request: CompletionRequest,
  apiKey: string,
  fetcher: typeof fetch = fetch,
) {
  const response = await requestCompletion(request, apiKey, fetcher);
  122;
  checkProviderResponse(response);
  try {
    const envelope = completionEnvelopeSchema.parse(await response.json());
    const choice = envelope.choices[0]!;
    if (choice.finish_reason !== 'stop' || !choice.message.content)
      throw new Error('Incomplete result.');
    return { content: JSON.parse(choice.message.content) as unknown, usage: envelope.usage };
  } catch {
    throw new OperationError('PROVIDER_INVALID_OUTPUT', 'Provider output failed validation.');
  }
}

async function requestCompletion(
  request: CompletionRequest,
  apiKey: string,
  fetcher: typeof fetch,
): Promise<Response> {
  try {
    return await fetcher('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(45_000),
      body: JSON.stringify({
        model: MODEL,
        messages: request.messages,
        max_completion_tokens: MAX_OUTPUT_TOKENS,
        reasoning_effort: 'low',
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: request.name,
            strict: true,
            schema: request.schema,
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
}

function checkProviderResponse(response: Response): void {
  if (response.ok) return;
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
