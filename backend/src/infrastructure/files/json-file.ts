import { mkdir, open, readFile, rename, link, unlink } from 'node:fs/promises';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { z } from 'zod';
import { OperationError } from '../../lib/operation-error.ts';

export function hasFileCode(error: unknown, code: string) {
  return error instanceof Error && 'code' in error && error.code === code;
}

export async function readJson<T>(path: string, schema: z.ZodType<T>): Promise<T | undefined> {
  let text: string;
  try {
    text = await readFile(path, 'utf8');
  } catch (error) {
    if (hasFileCode(error, 'ENOENT')) return undefined;
    throw error;
  }
  try {
    return schema.parse(JSON.parse(text));
  } catch {
    throw new OperationError('LOCAL_DATA_INVALID', 'Local JSON failed validation.');
  }
}

/** Same-directory staging + fsync. Readers see a complete file; create mode never replaces one. */
export async function writeJsonAtomic(
  path: string,
  value: unknown,
  mode: 'create' | 'replace' = 'create',
) {
  await mkdir(dirname(path), { recursive: true });
  const staged = `${path}.tmp-${randomUUID()}`;
  const handle = await open(staged, 'wx');
  try {
    try {
      await handle.writeFile(JSON.stringify(value, null, 2));
      await handle.sync();
    } finally {
      await handle.close();
    }
    if (mode === 'replace') await rename(staged, path);
    else {
      try {
        await link(staged, path);
      } catch (error) {
        if (hasFileCode(error, 'EEXIST'))
          throw new OperationError('LOCAL_CONFLICT', 'Record already exists.');
        throw error;
      }
    }
  } finally {
    await unlink(staged).catch((error) => {
      if (!hasFileCode(error, 'ENOENT')) throw error;
    });
  }
}
