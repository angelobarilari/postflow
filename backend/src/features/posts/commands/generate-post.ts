import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { generatePost } from '../generate-post.ts';
import { generateInstagram } from '../../../providers/groq/generate-instagram.ts';
import { readGenerationEnvironment } from '../../../config/generation-environment.ts';

export async function generatePostCommand(context: CliContext, options: Options) {
  const config: unknown = JSON.parse(
    await readFile(resolve(context.projectRoot, required(options, '--file')), 'utf8'),
  );
  const brandId = required(options, '--brand');
  const { GROQ_API_KEY } = readGenerationEnvironment(context.projectRoot);
  return generatePost(
    context.stateDir,
    brandId,
    config,
    { language: options['--language'], tone: options['--tone'] },
    (brand, selection) => generateInstagram(brand, selection, GROQ_API_KEY),
  );
}
