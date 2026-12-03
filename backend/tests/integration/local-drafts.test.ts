import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile, readdir, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { brandRepository } from '../../src/features/brands/brand-repository.ts';
import { draftRepository } from '../../src/features/contents/draft-repository.ts';
import { generateDrafts } from '../../src/features/contents/generate-drafts.ts';
import { generationCheckpoint } from '../../src/features/contents/generation-checkpoint.ts';
import { OperationError } from '../../src/lib/operation-error.ts';
import { stateDirectory, context, syntheticProvider } from '../support/local-fixtures.ts';

test('generate → persist → list → read preserves the original brand snapshot after updates', async () => {
  const state = stateDirectory();
  await brandRepository(state).importContext('a', context);
  await brandRepository(state).importContext('b', { ...context, name: 'Another brand' });
  let calls = 0;
  const record = await generateDrafts(
    state,
    'a',
    { topic: 'Plan your spending', tone: 'gentle' },
    async (input) => {
      calls++;
      return syntheticProvider(input);
    },
  );
  assert.equal(calls, 1);
  assert.equal(record.input.language, 'en');
  assert.equal(record.drafts.length, 3);
  assert.equal(new Set(record.drafts.map((draft) => draft.id)).size, 3);
  await brandRepository(state).importContext('a', { ...context, name: 'Updated brand' });
  const reopened = draftRepository(state);
  assert.equal((await reopened.list('a')).length, 3);
  const draft = await reopened.get('a', record.drafts[0]!.id);
  assert.equal(draft.brand.version, 1);
  assert.equal(draft.brand.context.name, context.name);
  assert.equal(draft.metadata.promptVersion, record.metadata.promptVersion);
  assert.deepEqual(await reopened.list('b'), []);
  await assert.rejects(
    reopened.get('b', draft.id),
    (error) => error instanceof OperationError && error.code === 'DRAFT_NOT_FOUND',
  );
  await assert.rejects(reopened.get('a', '../../outside'));
});

test('saved provider response can be recovered after final storage fails without another call', async () => {
  const state = stateDirectory();
  await brandRepository(state).importContext('a', context);
  const blocker = resolve(state, 'library/brands/a/generations');
  await writeFile(blocker, 'simulate an unavailable output directory');
  let calls = 0;
  await assert.rejects(
    generateDrafts(state, 'a', { topic: 'Test recovery' }, async (input) => {
      calls++;
      return syntheticProvider(input);
    }),
    (error) => error instanceof OperationError && error.code === 'WRITE_INCOMPLETE',
  );
  const savedUsage = await readFile(resolve(state, 'usage.json'), 'utf8');
  const checkpoints = await readdir(resolve(state, 'library/brands/a/requests'));
  const id = checkpoints.find((name) => name.endsWith('.result.json'))!.replace('.result.json', '');
  await unlink(blocker);
  const recovered = await generationCheckpoint(state).recover('a', id);
  assert.equal(recovered.drafts.length, 3);
  assert.deepEqual(await generationCheckpoint(state).recover('a', id), recovered);
  assert.equal((await draftRepository(state).list('a')).length, 3);
  assert.equal(calls, 1);
  assert.equal(await readFile(resolve(state, 'usage.json'), 'utf8'), savedUsage);
});

test('provider uncertainty pauses usage and cannot be recovered as a successful draft', async () => {
  const state = stateDirectory();
  await brandRepository(state).importContext('a', context);
  let calls = 0;
  const provider = async () => {
    calls++;
    throw new OperationError('PROVIDER_UNAVAILABLE', 'Timeout');
  };
  await assert.rejects(generateDrafts(state, 'a', { topic: 'Test timeout' }, provider));
  assert.deepEqual(await draftRepository(state).list('a'), []);
  await assert.rejects(generateDrafts(state, 'a', { topic: 'No retry' }, provider));
  assert.equal(calls, 1);
  const requests = await readdir(resolve(state, 'library/brands/a/requests'));
  const id = requests.find((name) => name.endsWith('.request.json'))!.replace('.request.json', '');
  await assert.rejects(
    generationCheckpoint(state).recover('a', id),
    (error) => error instanceof OperationError && error.code === 'CHECKPOINT_NOT_FOUND',
  );
});

test('corrupt committed drafts fail visibly; temporary unfinished files are ignored', async () => {
  const state = stateDirectory();
  await brandRepository(state).importContext('a', context);
  const directory = resolve(state, 'library/brands/a/generations');
  await mkdir(directory, { recursive: true });
  await writeFile(resolve(directory, 'unfinished.json.tmp-interrupted'), '{');
  assert.deepEqual(await draftRepository(state).list('a'), []);
  const record = await generateDrafts(state, 'a', { topic: 'Corruption test' }, syntheticProvider);
  const { language: _omittedLanguage, ...metadata } = record.metadata;
  await writeFile(resolve(directory, `${record.id}.json`), JSON.stringify({ ...record, metadata }));
  await assert.rejects(
    draftRepository(state).list('a'),
    (error) => error instanceof OperationError && error.code === 'LOCAL_DATA_INVALID',
  );
  await writeFile(resolve(directory, `${record.id}.json`), '{broken');
  await assert.rejects(
    draftRepository(state).list('a'),
    (error) => error instanceof OperationError && error.code === 'LOCAL_DATA_INVALID',
  );
});
