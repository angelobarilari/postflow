import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { draftReviewRepository } from '../draft-review-repository.ts';

export function listDrafts(context: CliContext, options: Options) {
  return draftReviewRepository(context.stateDir).list(required(options, '--brand'));
}
