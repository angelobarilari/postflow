import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reserveUsage } from '../../../src/features/usage/reserve-usage.ts';
import { usageSchema } from '../../../src/features/usage/schemas/usage.ts';

test('budget blocks request cap, token overflow and pause before another request', () => {
  const day = '2026-12-03';
  assert.deepEqual(reserveUsage(undefined, day, 5000), {
    date: day,
    requests: 1,
    tokens: 5000,
    paused: false,
  });
  for (const ledger of [
    { date: day, requests: 10, tokens: 100, paused: false },
    { date: day, requests: 1, tokens: 49_999, paused: false },
    { date: day, requests: 1, tokens: 100, paused: true },
  ])
    assert.throws(() => reserveUsage(ledger, day, 5000));
  assert.equal(
    reserveUsage({ date: day, requests: 10, tokens: 50_000, paused: true }, '2026-12-04', 5000)
      .requests,
    1,
  );
  assert.equal(
    usageSchema.safeParse({ date: day, requests: -1, tokens: 0, paused: false }).success,
    false,
  );
});
