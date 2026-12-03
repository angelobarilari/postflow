import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile, rename, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { withBudget } from '../../../src/features/usage/file-budget.ts';
import { OperationError } from '../../../src/lib/operation-error.ts';

const state = () =>
  resolve(
    dirname(fileURLToPath(import.meta.url)),
    '../../../../.postflow/budget-tests',
    randomUUID(),
  );

test('provider failure retains reservation and blocks subsequent calls', async () => {
  const dir = state();
  await assert.rejects(
    withBudget(dir, 5000, async () => {
      throw new Error('timeout');
    }),
  );
  const saved = JSON.parse(await readFile(resolve(dir, 'usage.json'), 'utf8'));
  assert.equal(saved.tokens, 5000);
  assert.equal(saved.paused, true);
  assert.equal(saved.lastFailure, 'GENERATION_FAILED');
  let called = false;
  await assert.rejects(
    withBudget(dir, 1000, async () => {
      called = true;
    }),
  );
  assert.equal(called, false);
});

test('corrupt ledger fails closed without network or resetting usage', async () => {
  const dir = state();
  await mkdir(dir, { recursive: true });
  await writeFile(resolve(dir, 'usage.json'), 'corrupt');
  let called = false;
  await assert.rejects(
    withBudget(dir, 1000, async () => {
      called = true;
    }),
  );
  assert.equal(called, false);
  assert.equal(await readFile(resolve(dir, 'usage.json'), 'utf8'), 'corrupt');
});

test('exclusive lock prevents two overlapping local provider calls', async () => {
  const dir = state();
  let release: () => void = () => {};
  let signalStarted: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const started = new Promise<void>((resolve) => {
    signalStarted = resolve;
  });
  const first = withBudget(dir, 1000, async () => {
    signalStarted();
    await gate;
    return 'ok';
  });
  await started;
  try {
    await assert.rejects(withBudget(dir, 1000, async () => 'must not run'));
  } finally {
    release();
  }
  assert.equal(await first, 'ok');
  assert.equal(JSON.parse(await readFile(resolve(dir, 'usage.json'), 'utf8')).requests, 1);
});

test('if recording a pause fails, retain the lock and block subsequent provider calls', async () => {
  const dir = state();
  await assert.rejects(
    withBudget(dir, 5000, async () => {
      await rename(resolve(dir, 'usage.json'), resolve(dir, 'usage-backup.json'));
      await mkdir(resolve(dir, 'usage.json'));
      throw new Error('provider uncertainty');
    }),
    (error) => error instanceof OperationError && error.code === 'LOCAL_USAGE_INVALID',
  );
  await access(resolve(dir, 'generation.lock'));
  let called = false;
  await assert.rejects(
    withBudget(dir, 1000, async () => {
      called = true;
    }),
  );
  assert.equal(called, false);
  assert.equal(JSON.parse(await readFile(resolve(dir, 'usage-backup.json'), 'utf8')).tokens, 5000);
});
