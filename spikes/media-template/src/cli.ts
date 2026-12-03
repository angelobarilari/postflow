import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { artInputSchema } from '@postflow/contracts/art';
import { renderCard } from './features/art/render-card.ts';
import { exportCard } from './features/art/export-card.ts';

async function main() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== '--input' || !args[1]))
    throw new Error('Use --input path.json');
  const input = artInputSchema.parse(
    JSON.parse(await readFile(resolve(root, args[1] ?? 'fixtures/spendwise.json'), 'utf8')),
  );
  const started = performance.now();
  const card = await renderCard(input);
  const paths = await exportCard(
    resolve(root, '../../.postflow/art'),
    card,
    Math.round(performance.now() - started),
  );
  console.log(
    `Rendered ${card.dimensions.width}x${card.dimensions.height} test concept. Human review required.`,
  );
  console.log(`PNG: ${paths.pngPath}\nJPEG: ${paths.jpegPath}\nMetadata: ${paths.metadataPath}`);
}
main().catch(() => {
  console.error('Art export failed. Check input, copy length, local font and Sharp installation.');
  process.exitCode = 1;
});
