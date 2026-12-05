import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createEditorialSample } from './features/posts/sample-posts.ts';

const projectRoot = fileURLToPath(new URL('../../', import.meta.url));
async function main() {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== '--file' || !args[1]))
    throw new Error('Use --file <sample.json>.');
  const file = args[1]
    ? resolve(projectRoot, args[1])
    : fileURLToPath(new URL('../fixtures/editorial-sample.json', import.meta.url));
  const raw: unknown = JSON.parse(await readFile(file, 'utf8'));
  console.log(
    JSON.stringify(await createEditorialSample(resolve(projectRoot, '.postflow'), raw), null, 2),
  );
}
main().catch(() => {
  console.error(
    'SAMPLE_FAILED: inspect input, layout and local filesystem. No provider was called.',
  );
  process.exitCode = 1;
});
