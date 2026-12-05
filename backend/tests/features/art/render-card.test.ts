import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { artInputSchema } from '@postflow/contracts/art';
import { renderCard } from '../../../src/features/art/render-card.ts';
import { escapeMarkup } from '../../../src/infrastructure/raster/render-text.ts';

const fixture = async (file = 'art-spendwise.json') =>
  artInputSchema.parse(
    JSON.parse(
      await readFile(fileURLToPath(new URL(`../../../fixtures/${file}`, import.meta.url)), 'utf8'),
    ),
  );

test('EN and pt-BR templates produce decodable PNG and JPEG at the intended dimensions', async () => {
  for (const file of ['art-spendwise.json', 'art-spendwise-pt-br.json']) {
    const card = await renderCard(await fixture(file));
    const { default: sharp } = await import('sharp');
    for (const buffer of [card.png, card.jpeg]) {
      const metadata = await sharp(buffer).metadata();
      assert.equal(metadata.width, 1080);
      assert.equal(metadata.height, 1350);
      assert.ok(buffer.length > 1000);
    }
  }
});

test('identical content yields identical image bytes on the same runtime/font', async () => {
  const input = await fixture();
  const first = await renderCard(input),
    second = await renderCard(input);
  assert.deepEqual(first.png, second.png);
  assert.deepEqual(first.jpeg, second.jpeg);
});

test('input markup is escaped and overlong or overflowing copy is rejected', async () => {
  assert.equal(escapeMarkup('<b>A & B</b>'), '&lt;b&gt;A &amp; B&lt;/b&gt;');
  const input = await fixture();
  assert.equal(artInputSchema.safeParse({ ...input, headline: 'a'.repeat(101) }).success, false);
  await assert.rejects(
    renderCard({ ...input, headline: 'A\n'.repeat(40).trim() }),
    /TEXT_OVERFLOW/,
  );
  await renderCard({ ...input, headline: 'A & B < C' });
});
