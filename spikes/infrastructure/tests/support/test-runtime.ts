import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID, randomBytes } from 'node:crypto';
import { Miniflare, Log, LogLevel } from 'miniflare';

const spikeDir = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export async function createTestRuntime(persistence?: string) {
  const a = randomUUID(),
    b = randomUUID();
  const tokenA = randomBytes(32).toString('hex'),
    tokenB = randomBytes(32).toString('hex');
  const runtime = new Miniflare({
    modules: true,
    scriptPath: resolve(spikeDir, 'dist/worker.js'),
    compatibilityDate: '2026-08-01',
    compatibilityFlags: ['nodejs_compat'],
    log: new Log(LogLevel.ERROR),
    d1Databases: { DB: 'postflow-test' },
    ...(persistence ? { d1Persist: persistence } : {}),
    bindings: {
      ADMIN_CREDENTIALS: JSON.stringify([
        { token: tokenA, workspaceId: a },
        { token: tokenB, workspaceId: b },
      ]),
    },
  });
  try {
    const db = await runtime.getD1Database('DB');
    const sql = await readFile(resolve(spikeDir, 'migrations/0001_sqlite.sql'), 'utf8');
    await db.batch(
      sql
        .split(';')
        .map((statement) => statement.trim())
        .filter(Boolean)
        .map((statement) => db.prepare(statement)),
    );
    await db
      .prepare('INSERT INTO workspaces(id,name) VALUES (?,?),(?,?)')
      .bind(a, 'A', b, 'B')
      .run();
    return {
      runtime,
      db,
      a,
      b,
      tokenA,
      tokenB,
      request: (path: string, token = '', method = 'GET', body?: unknown) =>
        runtime.dispatchFetch(`http://localhost/v1/${path}`, {
          method,
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        }),
    };
  } catch (error) {
    await runtime.dispose();
    throw error;
  }
}

export const brandInput = {
  name: 'Synthetic brand',
  context: { audience: 'Test users', description: 'Test content only' },
};
