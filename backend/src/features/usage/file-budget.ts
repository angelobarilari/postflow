import { mkdir, open, readFile, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { reserveUsage } from './reserve-usage.ts';
import { usageSchema, type Usage } from './schemas/usage.ts';
import { OperationError } from '../../lib/operation-error.ts';
import { writeJsonAtomic } from '../../infrastructure/files/json-file.ts';

/** Serializes local requests and persists a conservative reservation before network access. */
export async function withBudget<T>(
  stateDir: string,
  reserved: number,
  action: () => Promise<T>,
): Promise<T> {
  await mkdir(stateDir, { recursive: true });
  const lockPath = resolve(stateDir, 'generation.lock');
  const lock = await open(lockPath, 'wx').catch(() => {
    throw new OperationError('LOCAL_LOCKED', 'Cannot acquire local generation lock.');
  });
  let retainLock = false;
  try {
    const path = resolve(stateDir, 'usage.json');
    const date = new Date().toISOString().slice(0, 10);
    const saved = await readUsageLedger(path);
    const ledger = reserveUsage(saved, date, reserved);
    await writeJsonAtomic(path, ledger, 'replace');
    try {
      return await action();
    } catch (error) {
      const failure =
        error instanceof OperationError
          ? error
          : new OperationError('GENERATION_FAILED', 'Generation failed.');
      try {
        await writeJsonAtomic(
          path,
          { ...ledger, paused: true, lastFailure: failure.code },
          'replace',
        );
      } catch {
        retainLock = true;
        throw new OperationError(
          'LOCAL_USAGE_INVALID',
          'Cannot persist pause; generation lock retained for manual investigation.',
        );
      }
      throw failure;
    }
  } finally {
    await lock.close();
    if (!retainLock) await unlink(lockPath);
  }
}

async function readUsageLedger(path: string): Promise<Usage | undefined> {
  try {
    return usageSchema.parse(JSON.parse(await readFile(path, 'utf8')));
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT'))
      throw new OperationError(
        'LOCAL_USAGE_INVALID',
        'Usage ledger unreadable; generation blocked.',
      );
  }
}
