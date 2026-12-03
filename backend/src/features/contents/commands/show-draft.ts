import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { draftRepository } from '../draft-repository.ts';

export function showDraft(context: CliContext, options: Options) {
  return draftRepository(context.stateDir).get(
    required(options, '--brand'),
    required(options, '--id'),
  );
}
