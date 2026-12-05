import { mkdir, writeFile, rename } from 'node:fs/promises';
import { resolve } from 'node:path';
import { OperationError } from '../../lib/operation-error.ts';
import { validateDraft } from './validate-draft.ts';
import { randomUUID } from 'node:crypto';
import { draftReviewRepository } from './draft-review-repository.ts';
import { buildDraftExport, exportMarkdown } from './draft-export-mapping.ts';

/** A completed export appears as one directory; interrupted staging stays hidden. */
export async function exportDraft(
  stateDir: string,
  brandId: string,
  id: string,
  revision: number,
  outputDir = resolve(stateDir, 'exports'),
) {
  const draft = await draftReviewRepository(stateDir).get(brandId, id, revision);
  const validation = validateDraft(draft, new Date().toISOString());
  if (!validation.passed)
    throw new OperationError(
      'EDITORIAL_BLOCKED',
      'Threads preflight failed; inspect drafts:validate.',
    );
  const exportId = randomUUID();
  const artifact = buildDraftExport(draft, exportId, new Date().toISOString());
  const root = resolve(outputDir);
  await mkdir(root, { recursive: true });
  const staged = resolve(root, `.tmp-${exportId}`);
  const destination = resolve(root, `${id}-r${revision}-${exportId}`);
  await mkdir(staged);
  await writeFile(resolve(staged, 'draft.json'), JSON.stringify(artifact, null, 2), { flag: 'wx' });
  await writeFile(resolve(staged, 'draft.md'), exportMarkdown(artifact), { flag: 'wx' });
  await writeFile(resolve(staged, 'validation.json'), JSON.stringify(validation, null, 2), {
    flag: 'wx',
  });
  await rename(staged, destination);
  return {
    exportId,
    id,
    revision,
    status: draft.status,
    directory: destination,
    jsonPath: resolve(destination, 'draft.json'),
    markdownPath: resolve(destination, 'draft.md'),
    requiresHumanReview: artifact.requiresHumanReview,
  };
}
