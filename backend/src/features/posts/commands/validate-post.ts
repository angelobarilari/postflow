import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { revisionOption } from '../../../lib/cli/revision-option.ts';
import { validatePost } from '../validate-post.ts';

export function validatePostCommand(context: CliContext, options: Options) {
  return validatePost(
    context.stateDir,
    required(options, '--brand'),
    required(options, '--id'),
    revisionOption(options, '--revision', true),
  );
}
