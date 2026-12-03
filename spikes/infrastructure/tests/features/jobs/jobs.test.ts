import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createTestRuntime, brandInput } from '../../support/test-runtime.ts';
import { claimJob, completeJob } from '../../../src/features/jobs/job-repository.ts';

test('SQLite atomic claim, dedupe and stale worker fencing', { timeout: 30_000 }, async (t) => {
  const ctx = await createTestRuntime();
  t.after(() => ctx.runtime.dispose());
  const db = ctx.db;
  const brand = (await (await ctx.request('brands', ctx.tokenA, 'POST', brandInput)).json()) as {
    id: string;
  };
  const now = Date.now(),
    id = randomUUID();
  const insert = (jobId: string, workspaceId: string, key: string) =>
    db
      .prepare('INSERT INTO jobs(id,workspace_id,brand_id,dedupe_key,run_at) VALUES(?,?,?,?,?)')
      .bind(jobId, workspaceId, brand.id, key, now)
      .run();
  await assert.rejects(insert(randomUUID(), ctx.b, 'foreign'), /FOREIGN KEY/);
  await insert(id, ctx.a, 'unique');
  await assert.rejects(insert(randomUUID(), ctx.a, 'unique'), /UNIQUE/);
  const claims = (
    await Promise.all([
      claimJob(db, ctx.a, randomUUID(), now),
      claimJob(db, ctx.a, randomUUID(), now),
    ])
  ).filter((value) => value !== null);
  assert.equal(claims.length, 1);
  assert.equal(await claimJob(db, ctx.b, randomUUID(), now), null);
  const replacement = await claimJob(db, ctx.a, randomUUID(), now + 60_001);
  assert.ok(replacement);
  assert.equal(await completeJob(db, id, ctx.a, claims[0]!.lease_token, now + 60_002), false);
  assert.equal(await completeJob(db, id, ctx.b, replacement.lease_token, now + 60_002), false);
  assert.equal(await completeJob(db, id, ctx.a, replacement.lease_token, now + 60_002), true);
});
