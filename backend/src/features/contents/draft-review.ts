import { createHash } from 'node:crypto';
import {
  draftViewSchema,
  draftApprovalSchema,
  type DraftView,
  type DraftApproval,
  type DraftEdit,
} from '@postflow/contracts/drafts';
import { OperationError } from '../../lib/operation-error.ts';
import { storedRevisionSchema, type StoredRevision } from './schemas/draft-review.ts';

// Approval/status are derived separately and never change the content fingerprint.
export function draftRevisionHash(draft: DraftView): string {
  return createHash('sha256')
    .update(
      JSON.stringify({
        id: draft.id,
        generationId: draft.generationId,
        brandId: draft.brand.id,
        brandVersion: draft.brand.version,
        brandSha256: draft.brand.sha256,
        revision: draft.revision,
        revisedAt: draft.revisedAt,
        body: draft.body,
        claims: draft.claims,
        warnings: draft.warnings,
      }),
    )
    .digest('hex');
}

export function applyStoredRevision(previous: DraftView, record: StoredRevision): DraftView {
  const current = draftViewSchema.parse({
    ...previous,
    body: record.body,
    claims: record.claims,
    warnings: record.warnings,
    revision: record.revision,
    revisedAt: record.createdAt,
    status: 'DRAFT',
    approval: undefined,
  });
  if (
    record.id !== previous.id ||
    record.brandId !== previous.brand.id ||
    record.generationId !== previous.generationId ||
    record.revision !== previous.revision + 1 ||
    record.previousSha256 !== draftRevisionHash(previous) ||
    record.sha256 !== draftRevisionHash(current)
  )
    throw new OperationError('LOCAL_DATA_INVALID', 'Draft revision provenance is inconsistent.');
  return current;
}

export function applyApproval(draft: DraftView, approval: DraftApproval): DraftView {
  if (
    approval.id !== draft.id ||
    approval.brandId !== draft.brand.id ||
    approval.generationId !== draft.generationId ||
    approval.revision !== draft.revision ||
    approval.sha256 !== draftRevisionHash(draft)
  )
    throw new OperationError('LOCAL_DATA_INVALID', 'Approval does not match this revision.');
  return { ...draft, status: 'APPROVED', approval };
}

export function requireCurrentRevision(current: DraftView, expectedRevision: number): void {
  if (current.revision !== expectedRevision)
    throw new OperationError(
      'LOCAL_CONFLICT',
      'Draft changed; read the current revision before editing or approving.',
    );
}

export function createDraftRevision(current: DraftView, input: DraftEdit, createdAt: string) {
  requireCurrentRevision(current, input.expectedRevision);
  const next = draftViewSchema.parse({
    ...current,
    body: input.body,
    claims: input.claims,
    warnings: input.warnings,
    revision: current.revision + 1,
    revisedAt: createdAt,
    status: 'DRAFT',
    approval: undefined,
  });
  const record = storedRevisionSchema.parse({
    schemaVersion: 1,
    id: current.id,
    brandId: current.brand.id,
    generationId: current.generationId,
    body: input.body,
    claims: input.claims,
    warnings: input.warnings,
    revision: next.revision,
    previousSha256: draftRevisionHash(current),
    sha256: draftRevisionHash(next),
    createdAt,
  });
  return { next, record };
}

export function createDraftApproval(current: DraftView, approvedAt: string): DraftApproval {
  return draftApprovalSchema.parse({
    schemaVersion: 1,
    id: current.id,
    brandId: current.brand.id,
    generationId: current.generationId,
    revision: current.revision,
    sha256: draftRevisionHash(current),
    approvedAt,
  });
}
