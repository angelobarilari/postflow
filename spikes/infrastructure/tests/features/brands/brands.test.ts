import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTestRuntime, brandInput } from '../../support/test-runtime.ts';

test(
  'brand HTTP contracts and workspace isolation in workerd + SQLite/D1',
  { timeout: 30_000 },
  async (t) => {
    const ctx = await createTestRuntime();
    t.after(() => ctx.runtime.dispose());
    assert.equal((await ctx.request('health')).status, 200);
    assert.equal((await ctx.request('brands')).status, 401);
    assert.equal(
      (await ctx.request('brands', ctx.tokenA, 'POST', { ...brandInput, workspaceId: ctx.b }))
        .status,
      422,
    );
    assert.equal((await ctx.request('brands', ctx.tokenA, 'POST', {})).status, 422);
    assert.equal(
      (await ctx.request('brands', ctx.tokenA, 'POST', { name: 'x'.repeat(9000) })).status,
      413,
    );
    const response = await ctx.request('brands', ctx.tokenA, 'POST', brandInput);
    assert.equal(response.status, 201);
    const brand = (await response.json()) as { id: string; workspaceId: string };
    assert.equal(brand.workspaceId, ctx.a);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.ok(response.headers.get('x-request-id'));
    assert.equal((await ctx.request(`brands/${brand.id}`, ctx.tokenA)).status, 200);
    assert.equal((await ctx.request(`brands/${brand.id}`, ctx.tokenB)).status, 404);
    const list = (await (await ctx.request('brands', ctx.tokenB)).json()) as { items: unknown[] };
    assert.deepEqual(list.items, []);
  },
);
