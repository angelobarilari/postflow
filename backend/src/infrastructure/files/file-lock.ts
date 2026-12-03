import { mkdir, open, unlink } from 'node:fs/promises';
import { dirname } from 'node:path';
import { OperationError } from '../../lib/operation-error.ts';

export async function withFileLock<T>(path: string, action: () => Promise<T>) {
  await mkdir(dirname(path), { recursive: true });
  const lock = await open(path, 'wx').catch(() => {
    throw new OperationError('LOCAL_LOCKED', 'Local operation is already locked.');
  });
  try {
    return await action();
  } finally {
    await lock.close();
    await unlink(path);
  }
}
