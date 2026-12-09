import type { CliContext, Options } from '../../../config/cli-types.ts';
import { OperationError } from '../../../lib/operation-error.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { markPublishedInputSchema } from '../schemas/media-import.ts';
import { markMediaGroupPublished } from '../media-import.ts';

export function markMediaPublishedCommand(context: CliContext, options: Options) {
  const parsed = markPublishedInputSchema.safeParse({
    destination: required(options, '--destination'),
    ...(options['--post-id'] ? { postId: options['--post-id'] } : {}),
    ...(options['--post-url'] ? { postUrl: options['--post-url'] } : {}),
  });
  if (!parsed.success)
    throw new OperationError('INVALID_INPUT', 'Destination, post ID, or post URL is invalid.');
  return markMediaGroupPublished(
    context.stateDir,
    required(options, '--plan'),
    required(options, '--group'),
    parsed.data.destination,
    parsed.data.postId,
    parsed.data.postUrl,
  );
}
