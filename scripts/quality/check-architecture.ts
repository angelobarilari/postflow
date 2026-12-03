import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { architectureErrors } from './architecture-rules.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
async function sources(directory: string): Promise<string[]> {
  const entries = await readdir(resolve(root, directory), { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const file = `${directory}/${entry.name}`;
      return entry.isDirectory() ? sources(file) : entry.name.endsWith('.ts') ? [file] : [];
    }),
  );
  return nested.flat();
}
const files = (
  await Promise.all(
    [
      'backend/src',
      'packages/contracts/src',
      'spikes/text-generation/src',
      'spikes/media-template/src',
      'spikes/infrastructure/src',
    ].map(sources),
  )
).flat();
const errors = (
  await Promise.all(
    files.map(async (file) =>
      architectureErrors(file, await readFile(resolve(root, file), 'utf8')),
    ),
  )
).flat();
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else console.log(`Architecture boundaries validated in ${files.length} production modules.`);
