import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { revisionOption } from '../../../lib/cli/revision-option.ts';
import { draftReviewRepository } from '../draft-review-repository.ts';
import { validateDraft } from '../validate-draft.ts';

export async function validateDraftCommand(context: CliContext, options: Options) {
  return validateDraft(
    await draftReviewRepository(context.stateDir).get(
      required(options, '--brand'),
      required(options, '--id'),
      revisionOption(options, '--revision', true),
    ),
    new Date().toISOString(),
  );
}
