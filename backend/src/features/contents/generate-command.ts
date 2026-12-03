import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
import { required, type CliContext, type Options } from '../../config/cli-arguments.ts';
import { hasFileCode } from '../../infrastructure/files/json-file.ts';
import { OperationError } from '../../lib/operation-error.ts';
import { generate } from '../../providers/groq/generate.ts';
import { generateDrafts } from './generate-drafts.ts';

export async function generateCommand(context: CliContext, options: Options) {
  const brandId = required(options, '--brand'),
    topic = required(options, '--topic');
  try {
    loadEnvFile(resolve(context.projectRoot, '.env'));
  } catch (error) {
    if (!hasFileCode(error, 'ENOENT')) throw error;
  }
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key || process.env.GROQ_PLAN !== 'free')
    throw new OperationError(
      'INVALID_CONFIGURATION',
      'Configure the local key and confirm the account is Free.',
    );
  const record = await generateDrafts(
    context.stateDir,
    brandId,
    { topic, tone: options['--tone'], language: options['--language'] },
    (input) => generate(input, key),
  );
  return {
    generationId: record.id,
    brandId,
    brandVersion: record.brand.version,
    draftIds: record.drafts.map((draft) => draft.id),
    status: 'DRAFT',
    usage: record.metadata.usage,
    message: 'Saved locally. Human review required; nothing published.',
  };
}
