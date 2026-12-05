import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, readdir, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { EditorialSelection, InstagramResult } from '@postflow/contracts/editorial';
import type { BrandVersion } from '@postflow/contracts/brands';
import { brandRepository } from '../../src/features/brands/brand-repository.ts';
import { postRepository } from '../../src/features/posts/post-repository.ts';
import { generatePost, planPost } from '../../src/features/posts/generate-post.ts';
import { postGenerationCheckpoint } from '../../src/features/posts/post-generation-checkpoint.ts';
import { generateInstagram } from '../../src/providers/groq/generate-instagram.ts';
import { renderPost } from '../../src/features/posts/render-post.ts';
import { approvePost } from '../../src/features/posts/approve-post.ts';
import { exportPost } from '../../src/features/posts/export-post.ts';
import { validatePost } from '../../src/features/posts/validate-post.ts';
import { validatePostText } from '../../src/features/posts/editorial-validation.ts';
import { createEditorialSample } from '../../src/features/posts/sample-posts.ts';
import { generateDrafts } from '../../src/features/contents/generate-drafts.ts';
import { draftReviewRepository } from '../../src/features/contents/draft-review-repository.ts';
import { OperationError, type OperationCode } from '../../src/lib/operation-error.ts';
import { MODEL } from '../../src/config/limits.ts';
import { POST_PROMPT_VERSION } from '../../src/features/posts/build-post-messages.ts';
import { stateDirectory, context, syntheticProvider } from '../support/local-fixtures.ts';

const configuration = {
  pillars: [
    { id: 'planning', name: 'Planning', topics: ['Make room for upcoming commitments'] },
    { id: 'habits', name: 'Habits', topics: ['Build a small check-in habit'] },
  ],
  allowedUrls: [],
};
const code = (expected: OperationCode) => (error: unknown) =>
  error instanceof OperationError && error.code === expected;
async function setup() {
  const state = stateDirectory();
  await brandRepository(state).importContext('a', context);
  await brandRepository(state).importContext('b', { ...context, name: 'Other brand' });
  return state;
}
// Explicitly synthetic provider fixture; never installed as a CLI generation mode.
async function resultFor(
  _brand: BrandVersion['context'],
  selection: EditorialSelection,
): Promise<InstagramResult> {
  return {
    copy: {
      language: selection.language,
      caption: `${selection.topic}. Choose a manageable next step.`,
      art: {
        category: 'A SMALL REMINDER',
        headline: 'Make space to plan.',
        body: 'Look at the next commitment before choosing your next step.',
        takeaway: 'A little clarity helps.',
      },
    },
    claims: [],
    warnings: [],
    metadata: {
      provider: 'groq',
      model: MODEL,
      promptVersion: POST_PROMPT_VERSION,
      platform: 'instagram',
      language: selection.language,
      tone: selection.tone,
      simulated: false,
      requiresHumanReview: true,
      usage: { prompt_tokens: 200, completion_tokens: 150, total_tokens: 350 },
      createdAt: new Date().toISOString(),
    },
  };
}

test('planner balances pillars, consumes history once per post and refuses exhausted topics without a provider call', async () => {
  const state = await setup();
  let calls = 0;
  const provider = async (brand: BrandVersion['context'], selection: EditorialSelection) => {
    calls++;
    return resultFor(brand, selection);
  };
  assert.equal((await planPost(state, 'a', configuration)).pillarId, 'planning');
  const first = await generatePost(state, 'a', configuration, {}, provider);
  assert.equal(first.source, 'GENERATED');
  assert.equal(first.generation!.usage.total_tokens, 350);
  assert.equal(first.editorial!.pillarId, 'planning');
  await postRepository(state).edit('a', first.id, 1, {
    ...first.copy,
    caption: 'A manually revised caption.',
  });
  const edited = await postRepository(state).get('a', first.id);
  assert.equal(edited.source, 'MANUAL');
  assert.equal(edited.generation, undefined);
  assert.equal(edited.editorial!.topic, first.editorial!.topic);
  await postGenerationCheckpoint(state).recover('a', first.id);
  assert.equal((await postRepository(state).get('a', first.id)).revision, 2);
  assert.equal((await planPost(state, 'a', configuration)).pillarId, 'habits');
  const second = await generatePost(
    state,
    'a',
    configuration,
    { language: 'pt-BR', tone: 'gentle' },
    provider,
  );
  assert.equal(second.copy.language, 'pt-BR');
  assert.equal(second.generation!.tone, 'gentle');
  await assert.rejects(
    generatePost(state, 'a', configuration, {}, provider),
    code('PLAN_EXHAUSTED'),
  );
  assert.equal(calls, 2);
  assert.equal((await planPost(state, 'b', configuration)).pillarId, 'planning');
});

test('Instagram creation/editing rejects normalized duplicates across all history under a brand lock', async () => {
  const state = await setup();
  const selection = await planPost(state, 'a', configuration);
  const copy = (await resultFor(context, selection)).copy;
  const repo = postRepository(state);
  const first = await repo.create('a', copy);
  await repo.edit('a', first.id, 1, { ...copy, caption: 'Different current caption.' });
  await assert.rejects(
    repo.create('a', {
      ...copy,
      caption: `  ${copy.caption.toUpperCase().replaceAll(' ', '\n ')} `,
    }),
    code('DUPLICATE_CONTENT'),
  );
  const other = await repo.create('a', { ...copy, caption: 'An independent caption.' });
  await assert.rejects(repo.edit('a', other.id, 1, copy), code('DUPLICATE_CONTENT'));
  assert.equal((await repo.create('b', copy)).brand.id, 'b');
  const attempts = await Promise.allSettled([
    repo.create('a', { ...copy, caption: 'Concurrent new caption.' }),
    repo.create('a', { ...copy, caption: 'Concurrent new caption.' }),
  ]);
  assert.equal(attempts.filter((attempt) => attempt.status === 'fulfilled').length, 1);
});

test('saved structured responses recover idempotently after storage failure without spending or calling again', async () => {
  const state = await setup();
  let calls = 0;
  const blocked = resolve(state, 'library/brands/a/posts');
  await assert.rejects(
    generatePost(state, 'a', configuration, {}, async (brand, selection) => {
      calls++;
      await writeFile(blocked, 'simulate storage failure');
      return resultFor(brand, selection);
    }),
    code('WRITE_INCOMPLETE'),
  );
  const usage = await readFile(resolve(state, 'usage.json'), 'utf8');
  assert.equal(JSON.parse(usage).paused, true);
  const files = await readdir(resolve(state, 'library/brands/a/post-requests'));
  const id = files.find((file) => file.endsWith('.result.json'))!.replace('.result.json', '');
  await unlink(blocked);
  const checkpoint = postGenerationCheckpoint(state);
  const recovered = await checkpoint.recover('a', id);
  assert.deepEqual(await checkpoint.recover('a', id), recovered);
  assert.equal(recovered.generation!.requestId, id);
  assert.equal(recovered.source, 'GENERATED');
  assert.equal(calls, 1);
  assert.equal(await readFile(resolve(state, 'usage.json'), 'utf8'), usage);
  await assert.rejects(checkpoint.recover('b', id), code('CHECKPOINT_NOT_FOUND'));
});

test('a paused budget blocks generation before transport and remains byte-for-byte intact', async () => {
  const state = await setup();
  let calls = 0;
  const ledger = JSON.stringify({
    date: new Date().toISOString().slice(0, 10),
    requests: 9,
    tokens: 40_000,
    paused: true,
  });
  await writeFile(resolve(state, 'usage.json'), ledger);
  await assert.rejects(
    generatePost(state, 'a', configuration, {}, async (brand, selection) => {
      calls++;
      return resultFor(brand, selection);
    }),
    code('LOCAL_PAUSED'),
  );
  assert.equal(calls, 0);
  assert.equal(await readFile(resolve(state, 'usage.json'), 'utf8'), ledger);
});

test('structured Groq adapter validates the new schema, metadata and requested language without exposing raw output', async () => {
  const state = await setup(),
    selection = await planPost(state, 'a', configuration);
  const output = await resultFor(context, selection);
  let calls = 0;
  const fetcher: typeof fetch = async (_url, init) => {
    calls++;
    const sent = JSON.parse(String(init?.body));
    assert.equal(sent.response_format.json_schema.name, 'instagram_post');
    assert.equal(sent.response_format.json_schema.strict, true);
    assert.equal(sent.max_completion_tokens, 2400);
    return new Response(
      JSON.stringify({
        choices: [
          {
            finish_reason: 'stop',
            message: { content: JSON.stringify({ copy: output.copy, claims: [], warnings: [] }) },
          },
        ],
        usage: output.metadata.usage,
      }),
    );
  };
  const result = await generateInstagram(context, selection, 'synthetic-test-key', fetcher);
  assert.equal(result.metadata.promptVersion, POST_PROMPT_VERSION);
  assert.equal(calls, 1);
  await assert.rejects(
    generateInstagram(context, { ...selection, language: 'pt-BR' }, 'synthetic-test-key', fetcher),
    code('PROVIDER_INVALID_OUTPUT'),
  );
});

test('unconfirmed provider claims stay checkpointed and pause the reservation instead of producing a successful post', async () => {
  const state = await setup();
  await assert.rejects(
    generatePost(state, 'a', configuration, {}, async (brand, selection) => ({
      ...(await resultFor(brand, selection)),
      claims: ['An invented product feature.'],
    })),
    code('WRITE_INCOMPLETE'),
  );
  assert.deepEqual(await postRepository(state).list('a'), []);
  assert.equal(JSON.parse(await readFile(resolve(state, 'usage.json'), 'utf8')).paused, true);
});

test('editorial preflight checks links/media and blocks approval/export while keeping factual review explicit', async () => {
  const state = await setup();
  const copy = JSON.parse(
    await readFile(
      fileURLToPath(new URL('../../fixtures/instagram-post.json', import.meta.url)),
      'utf8',
    ),
  );
  const repo = postRepository(state);
  const bad = await repo.create('a', {
    ...copy,
    caption: 'Find more at https://unapproved.example/path',
  });
  await renderPost(state, 'a', bad.id, 1);
  const report = await validatePost(state, 'a', bad.id, 1);
  assert.equal(report.passed, false);
  assert.equal(report.humanFactReviewRequired, true);
  assert.ok(report.issues.some((issue) => issue.code === 'LINK_NOT_ALLOWED'));
  await assert.rejects(approvePost(state, 'a', bad.id, 1), code('EDITORIAL_BLOCKED'));
  await assert.rejects(exportPost(state, 'a', bad.id, 1), code('EDITORIAL_BLOCKED'));
  const safe = await repo.create('a', copy);
  assert.ok(
    (await validatePost(state, 'a', safe.id)).issues.some(
      (issue) => issue.code === 'MEDIA_REQUIRED',
    ),
  );
  await renderPost(state, 'a', safe.id, 1);
  const pass = await validatePost(state, 'a', safe.id, 1);
  assert.equal(pass.passed, true);
  assert.equal(pass.humanFactReviewRequired, true);
  const exported = await exportPost(state, 'a', safe.id, 1);
  assert.equal(
    JSON.parse(await readFile(resolve(exported.directory, 'validation.json'), 'utf8')).passed,
    true,
  );
});

test('Threads editing and response materialization also block exact text from another draft history', async () => {
  const state = await setup();
  const record = await generateDrafts(state, 'a', { topic: 'Original topic' }, syntheticProvider);
  const review = draftReviewRepository(state);
  await assert.rejects(
    review.edit('a', record.drafts[1]!.id, {
      body: ` ${record.drafts[0]!.body.toUpperCase()} `,
      claims: [],
      warnings: [],
      expectedRevision: 1,
    }),
    code('DUPLICATE_CONTENT'),
  );
  await assert.rejects(
    generateDrafts(state, 'a', { topic: 'Duplicate batch' }, syntheticProvider),
    code('WRITE_INCOMPLETE'),
  );
  assert.equal((await review.list('a')).length, 3);
});

test('recorded URL allowlists and exact confirmed claims pass while unsupported schemes and excessive tags fail', async () => {
  const state = await setup();
  const confirmed = 'A confirmed educational test fact.';
  await brandRepository(state).importContext('a', {
    ...context,
    confirmedProductClaims: [confirmed],
  });
  const post = await generatePost(
    state,
    'a',
    { ...configuration, allowedUrls: ['https://example.com/help'] },
    {},
    async (brand, selection) => {
      const result = await resultFor(brand, selection);
      return {
        ...result,
        copy: { ...result.copy, caption: `${confirmed} https://example.com/help` },
        claims: [confirmed],
      };
    },
  );
  assert.equal(
    validatePostText(post).some((issue) => issue.severity === 'ERROR'),
    false,
  );
  const issues = validatePostText({
    ...post,
    copy: { ...post.copy, caption: `javascript:alert(1) ${'#tag '.repeat(31)}` },
  });
  assert.ok(issues.some((issue) => issue.code === 'LINK_SCHEME'));
  assert.ok(issues.some((issue) => issue.code === 'CHANNEL_TEXT_LIMIT'));
  assert.ok(
    validatePostText({
      ...post,
      copy: { ...post.copy, caption: 'Visible dates mean fewer missed payments.' },
    }).some((issue) => issue.code === 'OUTCOME_PROMISE' && issue.severity === 'ERROR'),
  );
  assert.ok(
    validatePostText({
      ...post,
      copy: { ...post.copy, caption: 'https://user:password@example.com/help' },
    }).some((issue) => issue.code === 'LINK_NOT_ALLOWED'),
  );
});

test('the ten-post sample remains an isolated manual review artifact without invented human decisions or provider usage', async () => {
  const root = stateDirectory();
  const raw = JSON.parse(
    await readFile(
      fileURLToPath(new URL('../../fixtures/editorial-sample.json', import.meta.url)),
      'utf8',
    ),
  );
  const sample = await createEditorialSample(root, raw);
  const report = JSON.parse(await readFile(sample.reportPath, 'utf8'));
  assert.equal(report.entries.length, 10);
  assert.equal(
    report.entries.filter((entry: { language: string }) => entry.language === 'en').length,
    8,
  );
  assert.equal(
    report.entries.filter((entry: { language: string }) => entry.language === 'pt-BR').length,
    2,
  );
  assert.equal(report.providerRequests, 0);
  assert.equal(report.providerTokens, 0);
  assert.equal(report.humanReviewStatus, 'PENDING');
  for (const entry of report.entries) {
    assert.equal(entry.humanReviewMinutes, null);
    assert.equal(entry.validation.passed, true);
    assert.equal(entry.export.requiresHumanReview, true);
  }
  assert.ok((await readFile(sample.previewPath)).length > 1000);
});
