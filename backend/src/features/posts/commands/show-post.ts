import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { revisionOption } from '../../../lib/cli/revision-option.ts';
import { readCompletePost } from '../read-post.ts';

export async function showPost(context: CliContext, options: Options) {
  return (
    await readCompletePost(
      context.stateDir,
      required(options, '--brand'),
      required(options, '--id'),
      revisionOption(options, '--revision', true),
    )
  ).content;
}
