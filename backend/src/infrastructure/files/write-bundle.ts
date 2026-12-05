import { mkdir, writeFile, rename } from 'node:fs/promises';
import { resolve, basename } from 'node:path';
import { randomUUID } from 'node:crypto';

/** Same-directory staging: only a complete bundle becomes a committed directory. */
export async function writeBundle(
  root: string,
  name: string,
  files: Record<string, string | Uint8Array>,
): Promise<string> {
  const names = [name, ...Object.keys(files)];
  if (names.some((value) => basename(value) !== value || value === '.' || value === '..' || !value))
    throw new Error('Bundle names must be simple local filenames.');
  await mkdir(root, { recursive: true });
  const staged = resolve(root, `.tmp-${randomUUID()}`);
  await mkdir(staged);
  await Promise.all(
    Object.entries(files).map(([file, content]) =>
      writeFile(resolve(staged, file), content, { flag: 'wx' }),
    ),
  );
  const destination = resolve(root, name);
  await rename(staged, destination);
  return destination;
}
