import { readGenerationEnvironment } from '../../../config/generation-environment.ts';
import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { generate } from '../../../providers/groq/generate.ts';
import { generateDrafts } from '../generate-drafts.ts';

export async function generateCommand(context: CliContext, options: Options) {
  const brandId = required(options, '--brand'),
    topic = required(options, '--topic');
  const { GROQ_API_KEY: key } = readGenerationEnvironment(context.projectRoot);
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
