import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { revisionOption } from '../../../lib/cli/revision-option.ts';
import { resolve } from 'node:path';
import { exportPost } from '../export-post.ts';

export async function exportPostCommand(context: CliContext, options: Options) {
  return exportPost(
    context.stateDir,
    required(options, '--brand'),
    required(options, '--id'),
    revisionOption(options, '--revision'),
    options['--output'] ? resolve(context.projectRoot, options['--output']) : undefined,
  );
}
