import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
import { generationEnvironmentSchema } from './schemas/generation-environment.ts';
import { hasFileCode } from '../infrastructure/files/json-file.ts';
import { OperationError } from '../lib/operation-error.ts';

export function readGenerationEnvironment(projectRoot: string) {
  try {
    loadEnvFile(resolve(projectRoot, '.env'));
  } catch (error) {
    if (!hasFileCode(error, 'ENOENT')) throw error;
  }
  const result = generationEnvironmentSchema.safeParse(process.env);
  if (!result.success)
    throw new OperationError(
      'INVALID_CONFIGURATION',
      'Configure the local key and confirm the account is Free.',
    );
  return result.data;
}
