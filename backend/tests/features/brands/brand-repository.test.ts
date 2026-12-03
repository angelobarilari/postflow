import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { brandRepository } from '../../../src/features/brands/brand-repository.ts';
import { OperationError } from '../../../src/lib/operation-error.ts';
import { stateDirectory, context } from '../../support/local-fixtures.ts';

test('brand imports are immutable, versioned and deduplicated by validated content', async () => {
  const state = stateDirectory(),
    repo = brandRepository(state);
  const first = await repo.importContext('example', context);
  assert.equal(first.version, 1);
  assert.deepEqual(await repo.importContext('example', { ...context }), first);
  const second = await repo.importContext('example', {
    ...context,
    audience: 'A different audience',
  });
  assert.equal(second.version, 2);
  assert.equal((await brandRepository(state).get('example')).version, 2);
  assert.equal(
    JSON.parse(await readFile(resolve(state, 'library/brands/example/versions/1.json'), 'utf8'))
      .context.audience,
    context.audience,
  );
  assert.equal((await repo.list()).length, 1);
});

test('invalid brand paths and corrupt context cannot escape or disappear from history', async () => {
  const state = stateDirectory(),
    repo = brandRepository(state);
  await assert.rejects(
    repo.importContext('../outside', context),
    (error) => error instanceof OperationError && error.code === 'INVALID_INPUT',
  );
  await assert.rejects(
    repo.get('missing'),
    (error) => error instanceof OperationError && error.code === 'BRAND_NOT_FOUND',
  );
  const first = await repo.importContext('example', context);
  await writeFile(
    resolve(state, 'library/brands/example/versions/1.json'),
    JSON.stringify({ ...first, context: { ...context, name: 'Unexpected modification' } }),
  );
  await assert.rejects(
    repo.get('example'),
    (error) => error instanceof OperationError && error.code === 'LOCAL_DATA_INVALID',
  );
  await assert.rejects(repo.list());
});
