import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
import { threadsEnvironmentSchema } from './schemas/threads-environment.ts';
import { hasFileCode } from '../infrastructure/files/json-file.ts';
import { OperationError } from '../lib/operation-error.ts';

export function readThreadsEnvironment(projectRoot: string) {
  try {
    loadEnvFile(resolve(projectRoot, '.env.threads'));
  } catch (error) {
    if (!hasFileCode(error, 'ENOENT')) throw error;
  }
  const result = threadsEnvironmentSchema.safeParse(process.env);
  if (!result.success)
    throw new OperationError(
      'INVALID_CONFIGURATION',
      'Configure THREADS_ACCESS_TOKEN, THREADS_ID, and THREADS_SECRET_KEY in the root .env.threads.',
    );
  return result.data;
}
