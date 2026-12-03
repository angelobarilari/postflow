import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { z } from 'zod';
import { readJson, writeJsonAtomic } from '../../src/infrastructure/files/json-file.ts';
import { stateDirectory } from '../support/local-fixtures.ts';

test('competing create writes cannot overwrite an existing complete JSON record', async () => {
  const path = resolve(stateDirectory(), 'data.json');
  const outcomes = await Promise.allSettled([
    writeJsonAtomic(path, { version: 1 }),
    writeJsonAtomic(path, { version: 2 }),
  ]);
  assert.equal(outcomes.filter((result) => result.status === 'fulfilled').length, 1);
  const winner = JSON.parse(await readFile(path, 'utf8'));
  await assert.rejects(writeJsonAtomic(path, { version: 3 }));
  assert.deepEqual(JSON.parse(await readFile(path, 'utf8')), winner);
});

test('failed serialization and interrupted staging preserve previous committed data', async () => {
  const state = stateDirectory(),
    path = resolve(state, 'data.json');
  await writeJsonAtomic(path, { version: 1 });
  const circular: Record<string, unknown> = {};
  circular.self = circular;
  await assert.rejects(writeJsonAtomic(path, circular, 'replace'));
  assert.deepEqual(JSON.parse(await readFile(path, 'utf8')), { version: 1 });
  assert.deepEqual(await readdir(state), ['data.json']);
  await writeFile(`${path}.tmp-interrupted`, '{unfinished');
  assert.deepEqual(await readJson(path, z.object({ version: z.number() })), { version: 1 });
  await writeJsonAtomic(path, { version: 2 }, 'replace');
  assert.deepEqual(await readJson(path, z.object({ version: z.number() })), { version: 2 });
});
