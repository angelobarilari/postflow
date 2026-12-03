import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate } from '@postflow/backend/generation';
import { buildMessages } from '@postflow/backend/prompt';
import { readGenerationInput } from './features/contents/read-generation-input.ts';
import { exportDrafts } from './features/contents/export-drafts.ts';
import { withBudget } from '@postflow/backend/budget';
import { MAX_OUTPUT_TOKENS } from '@postflow/backend/limits';
import { OperationError } from '@postflow/backend/errors';

async function main() {
  const spikeDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const stateDir = resolve(spikeDir, '../../.postflow');
  const input = await readGenerationInput(process.argv.slice(2), spikeDir);
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey || process.env.GROQ_PLAN !== 'free')
    throw new Error('Configure the API key and confirm GROQ_PLAN=free.');
  const reserved =
    Buffer.byteLength(JSON.stringify(buildMessages(input))) + 2048 + MAX_OUTPUT_TOKENS;
  const result = await withBudget(stateDir, reserved, () => generate(input, apiKey));
  const paths = await exportDrafts(resolve(stateDir, 'outputs'), input, result);
  console.log(
    `Generated 3 drafts for review. Usage: ${result.metadata.usage.total_tokens} tokens.`,
  );
  console.log(`JSON: ${paths.jsonPath}\nMarkdown: ${paths.markdownPath}`);
}

main().catch((error: unknown) => {
  if (error instanceof OperationError) console.error(`Stopped: ${error.code}.`);
  console.error(
    'Generation stopped. Verify input, .env, Free account quota and .postflow usage/lock. No automatic retry.',
  );
  process.exitCode = 1;
});
