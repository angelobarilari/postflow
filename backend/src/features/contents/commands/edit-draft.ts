import { readFile } from 'node:fs/promises';
import { postSchema } from '@postflow/contracts/generation';
import { resolve } from 'node:path';
import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { revisionOption } from '../../../lib/cli/revision-option.ts';
import { draftReviewRepository } from '../draft-review-repository.ts';

export async function editDraft(context: CliContext, options: Options) {
  const brandId = required(options, '--brand');
  const id = required(options, '--id');
  const expectedRevision = revisionOption(options, '--expected-revision');
  const raw: unknown = JSON.parse(
    await readFile(resolve(context.projectRoot, required(options, '--file')), 'utf8'),
  );
  // Validate the file independently; callers cannot override the CLI concurrency token.
  const post = postSchema.parse(raw);
  return draftReviewRepository(context.stateDir).edit(brandId, id, { ...post, expectedRevision });
}
