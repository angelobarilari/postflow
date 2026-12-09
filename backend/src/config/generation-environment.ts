import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
import { generationEnvironmentSchema } from './schemas/generation-environment.ts';
import { hasFileCode } from '../infrastructure/files/json-file.ts';
import { OperationError } from '../lib/operation-error.ts';

export function readGenerationEnvironment(projectRoot: string) {
  for (const file of ['.env.groq', '.env']) {
    try {
      loadEnvFile(resolve(projectRoot, file));
    } catch (error) {
      if (!hasFileCode(error, 'ENOENT')) throw error;
    }
  }
  const result = generationEnvironmentSchema.safeParse(process.env);
  if (!result.success)
    throw new OperationError(
      'INVALID_CONFIGURATION',
      'Configure GROQ_API_KEY in the root .env.groq and confirm GROQ_PLAN=free.',
    );
  return result.data;
}
