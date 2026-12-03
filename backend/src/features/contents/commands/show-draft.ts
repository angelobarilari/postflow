import type { CliContext, Options } from '../../../config/cli-types.ts';
import { revisionOption } from '../../../lib/cli/revision-option.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { draftReviewRepository } from '../draft-review-repository.ts';

export function showDraft(context: CliContext, options: Options) {
  return draftReviewRepository(context.stateDir).get(
    required(options, '--brand'),
    required(options, '--id'),
    revisionOption(options, '--revision', true),
  );
}
