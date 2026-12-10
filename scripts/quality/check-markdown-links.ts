import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { missingLocalLinks } from './local-markdown-links.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const files = [
  ...new Set(
    execFileSync(
      'git',
      ['ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', '*.md'],
      { cwd: root, encoding: 'utf8' },
    )
      .split('\0')
      .filter((file) => file && existsSync(resolve(root, file))),
  ),
];
const errors: string[] = [];
for (const file of files)
  errors.push(
    ...missingLocalLinks(resolve(root, file), await readFile(resolve(root, file), 'utf8')),
  );
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else
  console.log(`Validated local Markdown links in ${files.length} files (tracked and non-ignored).`);
