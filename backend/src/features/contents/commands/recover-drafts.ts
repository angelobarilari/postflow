import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { generationCheckpoint } from '../generation-checkpoint.ts';

export function recoverDrafts(context: CliContext, options: Options) {
  return generationCheckpoint(context.stateDir).recover(
    required(options, '--brand'),
    required(options, '--generation'),
  );
}
