import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { draftReviewRepository } from '../draft-review-repository.ts';

export function draftHistory(context: CliContext, options: Options) {
  return draftReviewRepository(context.stateDir).history(
    required(options, '--brand'),
    required(options, '--id'),
  );
}
