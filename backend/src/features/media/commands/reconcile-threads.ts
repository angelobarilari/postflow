import type { CliContext, Options } from '../../../config/cli-types.ts';
import { readThreadsEnvironment } from '../../../config/threads-environment.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { createThreadsPublisher } from '../../../providers/threads/publish.ts';
import { reconcileThreadsMedia } from '../threads-publishing.ts';

export async function reconcileThreadsCommand(context: CliContext, options: Options) {
  const environment = readThreadsEnvironment(context.projectRoot);
  const publisher = createThreadsPublisher(environment);
  return reconcileThreadsMedia(
    context.stateDir,
    required(options, '--plan'),
    required(options, '--group'),
    required(options, '--post-id'),
    publisher,
  );
}
