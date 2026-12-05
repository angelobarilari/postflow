import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { revisionOption } from '../../../lib/cli/revision-option.ts';
import { approvePost } from '../approve-post.ts';

export async function approvePostCommand(context: CliContext, options: Options) {
  return approvePost(
    context.stateDir,
    required(options, '--brand'),
    required(options, '--id'),
    revisionOption(options, '--revision'),
  );
}
