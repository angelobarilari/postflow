import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Miniflare, Log, LogLevel } from 'miniflare';
import { createTestRuntime } from '../support/test-runtime.ts';

test(
  'D1 batch rolls back all writes and SQLite survives runtime restart',
  { timeout: 30_000 },
  async () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const persistence = resolve(here, '../../../../.postflow/infrastructure/d1', randomUUID());
    const ctx = await createTestRuntime(persistence);
    const id = randomUUID();
    try {
      await assert.rejects(
        ctx.db.batch([
          ctx.db.prepare('INSERT INTO workspaces(id,name) VALUES (?,?)').bind(id, 'Rollback'),
          ctx.db.prepare('INSERT INTO workspaces(id,name) VALUES (?,?)').bind(ctx.a, 'Duplicate'),
        ]),
      );
      assert.equal(
        await ctx.db.prepare('SELECT id FROM workspaces WHERE id=?').bind(id).first(),
        null,
      );
      await ctx.db
        .prepare('INSERT INTO workspaces(id,name) VALUES (?,?)')
        .bind(id, 'Persisted')
        .run();
    } finally {
      await ctx.runtime.dispose();
    }
    const restarted = new Miniflare({
      modules: true,
      script: 'export default {fetch(){return new Response("ok")}}',
      compatibilityDate: '2026-08-01',
      d1Databases: { DB: 'postflow-test' },
      d1Persist: persistence,
      log: new Log(LogLevel.ERROR),
    });
    try {
      const db = await restarted.getD1Database('DB');
      assert.deepEqual(
        await db.prepare('SELECT name FROM workspaces WHERE id=?').bind(id).first(),
        { name: 'Persisted' },
      );
    } finally {
      await restarted.dispose();
    }
  },
);
