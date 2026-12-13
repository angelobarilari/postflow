import type { CliContext, Options } from '../../../config/cli-types.ts';
import { readThreadsEnvironment } from '../../../config/threads-environment.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { OperationError } from '../../../lib/operation-error.ts';
import { createThreadsPublisher } from '../../../providers/threads/publish.ts';
import { publishThreadsMedia } from '../threads-publishing.ts';

function yesOrNo(value: string | undefined, flag: string, defaultValue = false) {
  if (value === undefined) return defaultValue;
  if (value === 'yes') return true;
  if (value === 'no') return false;
  throw new OperationError('INVALID_INPUT', `${flag} must be yes or no.`);
}

export async function publishThreadsCommand(context: CliContext, options: Options) {
  const environment = readThreadsEnvironment(context.projectRoot);
  const publisher = createThreadsPublisher(environment);
  const authorized = yesOrNo(required(options, '--authorized'), '--authorized');
  if (!authorized)
    throw new OperationError('INVALID_INPUT', 'Threads publishing requires --authorized yes.');
  return publishThreadsMedia(
    context.stateDir,
    required(options, '--plan'),
    required(options, '--group'),
    {
      text: required(options, '--text'),
      authorized,
      retry: yesOrNo(options['--retry'], '--retry'),
      isMadeWithAi: yesOrNo(options['--ai-generated'], '--ai-generated'),
    },
    publisher,
  );
}
