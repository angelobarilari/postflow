import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
import { cloudinaryEnvironmentSchema } from './schemas/cloudinary-environment.ts';
import { hasFileCode } from '../infrastructure/files/json-file.ts';
import { OperationError } from '../lib/operation-error.ts';

export function readCloudinaryEnvironment(projectRoot: string) {
  try {
    loadEnvFile(resolve(projectRoot, '.env.cloudinary'));
  } catch (error) {
    if (!hasFileCode(error, 'ENOENT')) throw error;
  }
  const result = cloudinaryEnvironmentSchema.safeParse(process.env);
  if (!result.success)
    throw new OperationError(
      'INVALID_CONFIGURATION',
      'Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in the root .env.cloudinary.',
    );
  return result.data;
}
