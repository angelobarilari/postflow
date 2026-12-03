import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { draftRepository } from '../draft-repository.ts';

export function listDrafts(context: CliContext, options: Options) {
  return draftRepository(context.stateDir).list(required(options, '--brand'));
}
