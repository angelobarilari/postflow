import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { postGenerationCheckpoint } from '../post-generation-checkpoint.ts';

export function recoverPostCommand(context: CliContext, options: Options) {
  return postGenerationCheckpoint(context.stateDir).recover(
    required(options, '--brand'),
    required(options, '--id'),
  );
}
