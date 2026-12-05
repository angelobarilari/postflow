import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { revisionOption } from '../../../lib/cli/revision-option.ts';
import { renderPost } from '../render-post.ts';

export async function renderPostCommand(context: CliContext, options: Options) {
  return renderPost(
    context.stateDir,
    required(options, '--brand'),
    required(options, '--id'),
    revisionOption(options, '--revision'),
  );
}
