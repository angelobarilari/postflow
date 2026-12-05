import { resolve } from 'node:path';
import {
  draftApprovalSchema,
  draftEditSchema,
  draftViewSchema,
  revisionNumberSchema,
  type DraftView,
} from '@postflow/contracts/drafts';
import { readJson, writeJsonAtomic } from '../../infrastructure/files/json-file.ts';
import { readDirectory } from '../../infrastructure/files/directory.ts';
import { withFileLock } from '../../infrastructure/files/file-lock.ts';
import { validateDraft } from './validate-draft.ts';
import { contentFingerprint } from '../../lib/content-fingerprint.ts';
import { OperationError } from '../../lib/operation-error.ts';
import { brandDirectory } from '../brands/brand-files.ts';
import { draftRepository } from './draft-repository.ts';
import { storedRevisionSchema } from './schemas/draft-review.ts';
import {
  applyApproval,
  applyStoredRevision,
  createDraftRevision,
  createDraftApproval,
  requireCurrentRevision,
} from './draft-review.ts';

/** Append-only revisions and approvals; original generation records are never rewritten. */
export function draftReviewRepository(stateDir: string) {
  const originals = draftRepository(stateDir);
  const directory = (draft: DraftView) =>
    resolve(brandDirectory(stateDir, draft.brand.id), 'drafts', draft.id);

  async function history(brandId: string, id: string): Promise<DraftView[]> {
    const original = await originals.get(brandId, id);
    const first = draftViewSchema.parse({ ...original, revisedAt: original.metadata.createdAt });
    const root = directory(first);
    // Read approvals first: immutable append-only records guarantee that each
    // observed approval's revision is visible in the subsequent revision scan.
    const approvals = await revisionFiles(resolve(root, 'approvals'), 1);
    const revisions = [first];
    for (const number of await revisionFiles(resolve(root, 'revisions'), 2)) {
      const stored = await readJson(
        resolve(root, 'revisions', `${number}.json`),
        storedRevisionSchema,
      );
      if (!stored || stored.revision !== number)
        throw new OperationError('LOCAL_DATA_INVALID', 'Revision record is missing or misnamed.');
      revisions.push(applyStoredRevision(revisions[revisions.length - 1]!, stored));
    }
    for (const number of approvals) {
      const draft = revisions[number - 1];
      const approval = await readJson(
        resolve(root, 'approvals', `${number}.json`),
        draftApprovalSchema,
      );
      if (!draft || !approval)
        throw new OperationError('LOCAL_DATA_INVALID', 'Approval references a missing revision.');
      revisions[number - 1] = applyApproval(draft, approval);
    }
    return revisions;
  }

  async function get(brandId: string, id: string, revision?: number): Promise<DraftView> {
    if (revision !== undefined) revisionNumberSchema.parse(revision);
    const revisions = await history(brandId, id);
    const selected =
      revision === undefined ? revisions[revisions.length - 1] : revisions[revision - 1];
    if (!selected) throw new OperationError('REVISION_NOT_FOUND', 'Draft revision not found.');
    return selected;
  }

  async function assertUniqueBodies(brandId: string, bodies: { id: string; body: string }[]) {
    const fingerprints = new Set(bodies.map((draft) => contentFingerprint(draft.body)));
    if (fingerprints.size !== bodies.length)
      throw new OperationError('DUPLICATE_CONTENT', 'Duplicate Threads suggestions in this batch.');
    const excluded = new Set(bodies.map((draft) => draft.id));
    for (const existing of await originals.list(brandId)) {
      if (excluded.has(existing.id)) continue;
      if (
        (await history(brandId, existing.id)).some((draft) =>
          fingerprints.has(contentFingerprint(draft.body)),
        )
      )
        throw new OperationError(
          'DUPLICATE_CONTENT',
          'This text already exists in this brand/Threads history.',
        );
    }
  }
  const withBrand = <T>(brandId: string, action: () => Promise<T>) =>
    withFileLock(resolve(brandDirectory(stateDir, brandId), 'threads.lock'), action);

  async function edit(brandId: string, id: string, raw: unknown) {
    const input = draftEditSchema.parse(raw);
    const original = await get(brandId, id);
    return withBrand(brandId, () =>
      withFileLock(resolve(directory(original), 'draft.lock'), async () => {
        const current = await get(brandId, id);
        requireCurrentRevision(current, input.expectedRevision);
        await assertUniqueBodies(brandId, [{ id, body: input.body }]);
        const { next, record } = createDraftRevision(current, input, new Date().toISOString());
        await writeJsonAtomic(
          resolve(directory(current), 'revisions', `${next.revision}.json`),
          record,
        );
        return next;
      }),
    );
  }

  async function approve(brandId: string, id: string, revision: number) {
    revisionNumberSchema.parse(revision);
    const original = await get(brandId, id);
    return withBrand(brandId, () =>
      withFileLock(resolve(directory(original), 'draft.lock'), async () => {
        const current = await get(brandId, id);
        requireCurrentRevision(current, revision);
        await assertUniqueBodies(brandId, [{ id, body: current.body }]);
        if (!validateDraft(current, new Date().toISOString()).passed)
          throw new OperationError(
            'EDITORIAL_BLOCKED',
            'Threads preflight failed; inspect drafts:validate.',
          );
        if (current.approval) return current;
        const approval = createDraftApproval(current, new Date().toISOString());
        await writeJsonAtomic(
          resolve(directory(current), 'approvals', `${revision}.json`),
          approval,
        );
        return applyApproval(current, approval);
      }),
    );
  }

  return {
    get,
    history,
    assertUniqueBodies,
    edit,
    approve,
    async list(brandId: string) {
      const summaries = await originals.list(brandId);
      return Promise.all(
        summaries.map(async (summary) => {
          const current = await get(brandId, summary.id);
          return {
            ...summary,
            revision: current.revision,
            status: current.status,
            preview: Array.from(current.body).slice(0, 90).join(''),
          };
        }),
      );
    },
  };
}

async function revisionFiles(directory: string, minimum: number): Promise<number[]> {
  const entries = (await readDirectory(directory)).filter((entry) => entry.name.endsWith('.json'));
  return entries
    .map((entry) => {
      const number = Number(entry.name.slice(0, -5));
      if (
        !entry.isFile() ||
        !/^[1-9]\d*\.json$/.test(entry.name) ||
        !Number.isSafeInteger(number) ||
        number < minimum
      )
        throw new OperationError('LOCAL_DATA_INVALID', 'Unexpected revision history file.');
      return number;
    })
    .sort((a, b) => a - b);
}
