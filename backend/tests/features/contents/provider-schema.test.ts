import { test } from 'node:test';
import assert from 'node:assert/strict';
import { postsResponseJsonSchema } from '../../../src/providers/groq/schemas/completion.ts';

test('derived Groq schema preserves the validated wire contract', () => {
  assert.deepEqual(postsResponseJsonSchema, {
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
  });
});
