import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { planPost } from '../generate-post.ts';

export async function planPostCommand(context: CliContext, options: Options) {
  const config: unknown = JSON.parse(
    await readFile(resolve(context.projectRoot, required(options, '--file')), 'utf8'),
  );
  return planPost(context.stateDir, required(options, '--brand'), config, {
    language: options['--language'],
    tone: options['--tone'],
  });
}
