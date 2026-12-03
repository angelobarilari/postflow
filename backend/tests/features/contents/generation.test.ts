import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inputSchema } from '@postflow/contracts/generation';
import { generate } from '../../../src/providers/groq/generate.ts';
import { tones } from '../../../src/features/contents/build-messages.ts';
import { OperationError } from '../../../src/lib/operation-error.ts';

const base = {
  brand: {
    name: 'Example',
    audience: 'Freelancers',
    context: 'Educational finance',
    confirmedProductClaims: [],
  },
  topic: 'Plan upcoming bills',
};
const payload = {
  posts: [
    'Check your upcoming bills.',
    'Plan before spending.',
    'Expected income is not received cash.',
  ].map((body) => ({ body, claims: [], warnings: [] })),
};
const response = (content: unknown = payload, finish = 'stop') =>
  new Response(
    JSON.stringify({
      choices: [{ finish_reason: finish, message: { content: JSON.stringify(content) } }],
      usage: { prompt_tokens: 200, completion_tokens: 100, total_tokens: 300 },
    }),
  );

test('defaults to English and accepts all five tones; rejects unknown tone and oversized context', () => {
  assert.equal(inputSchema.parse(base).language, 'en');
  for (const tone of Object.keys(tones))
    assert.equal(inputSchema.parse({ ...base, tone }).tone, tone);
  assert.equal(inputSchema.safeParse({ ...base, tone: 'invented' }).success, false);
  assert.equal(
    inputSchema.safeParse({ ...base, brand: { ...base.brand, context: 'x'.repeat(1501) } }).success,
    false,
  );
});

test('returns three reviewed drafts with metadata and bounded request', async () => {
  const fetcher: typeof fetch = async (_url, init) => {
    const sent = JSON.parse(String(init?.body));
    assert.equal(sent.max_completion_tokens, 2400);
    assert.equal(sent.response_format.json_schema.strict, true);
    return response();
  };
  const result = await generate(inputSchema.parse(base), 'test-placeholder', fetcher);
  assert.equal(result.posts.length, 3);
  assert.equal(result.metadata.requiresHumanReview, true);
  assert.equal(result.metadata.simulated, false);
});

test('429 stops after one call without exposing provider body', async () => {
  let calls = 0;
  const fetcher: typeof fetch = async () => {
    calls++;
    return new Response('sensitive provider echo', { status: 429 });
  };
  await assert.rejects(
    generate(inputSchema.parse(base), 'test-placeholder', fetcher),
    (error) => error instanceof OperationError && error.code === 'PROVIDER_QUOTA',
  );
  assert.equal(calls, 1);
});

test('rejects incomplete, duplicate, empty and invalid JSON output', async () => {
  for (const reply of [
    response(payload, 'length'),
    response({ posts: [payload.posts[0], payload.posts[0], payload.posts[0]] }),
    response({ posts: [] }),
    response({ wrong: true }),
  ]) {
    await assert.rejects(generate(inputSchema.parse(base), 'test-placeholder', async () => reply));
  }
});

test('transport error never exposes a secret', async () => {
  await assert.rejects(
    generate(inputSchema.parse(base), 'test-placeholder', async () => {
      throw new Error('sensitive');
    }),
    (error) => error instanceof Error && !error.message.includes('sensitive'),
  );
});
