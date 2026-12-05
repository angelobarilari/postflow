import { createHash } from 'node:crypto';
import { artInputSchema } from '@postflow/contracts/art';
import {
  postRevisionSchema,
  postCopySchema,
  postApprovalSchema,
  type PostRevision,
  type PostCopy,
  type PostRender,
  type PostApproval,
} from '@postflow/contracts/posts';
import type { BrandVersion } from '@postflow/contracts/brands';
import type { PostProvenance, EditorialSelection } from '@postflow/contracts/editorial';
import { validateBrandVersion } from '../brands/brand-version.ts';
import { OperationError } from '../../lib/operation-error.ts';

export const sha256 = (value: string | Uint8Array) =>
  createHash('sha256').update(value).digest('hex');

export function postArtInput(post: PostRevision) {
  return artInputSchema.parse({
    ...post.copy.art,
    brand: post.brand.context.name,
    language: post.copy.language,
  });
}

export function createPostRevision(
  id: string,
  brand: BrandVersion,
  copy: PostCopy,
  createdAt: string,
  previous?: PostRevision,
  provenance?: { generation: PostProvenance; editorial: EditorialSelection },
): PostRevision {
  copy = postCopySchema.parse(copy);
  const payload = {
    schemaVersion: 1 as const,
    id,
    platform: 'instagram' as const,
    source: provenance ? ('GENERATED' as const) : ('MANUAL' as const),
    revision: previous ? previous.revision + 1 : 1,
    brand,
    copy,
    createdAt,
    ...(previous ? { previousSha256: previous.sha256 } : {}),
    ...(provenance ? provenance : previous?.editorial ? { editorial: previous.editorial } : {}),
  };
  const record = postRevisionSchema.parse({ ...payload, sha256: sha256(JSON.stringify(payload)) });
  postArtInput(record);
  return record;
}

export function validatePostRevision(
  record: PostRevision,
  brandId: string,
  id: string,
  number: number,
  previous?: PostRevision,
): PostRevision {
  const { sha256: hash, ...payload } = record;
  validateBrandVersion(record.brand, brandId, record.brand.version);
  if (
    record.id !== id ||
    record.revision !== number ||
    record.revision !== (previous ? previous.revision + 1 : 1) ||
    record.previousSha256 !== previous?.sha256 ||
    hash !== sha256(JSON.stringify(payload)) ||
    (record.source === 'GENERATED' &&
      (record.generation?.requestId !== record.id ||
        record.generation.language !== record.copy.language ||
        record.editorial?.language !== record.copy.language ||
        record.generation.tone !== record.editorial?.tone ||
        record.generation.createdAt !== record.createdAt)) ||
    (previous && JSON.stringify(record.brand) !== JSON.stringify(previous.brand))
  )
    throw new OperationError('LOCAL_DATA_INVALID', 'Post revision provenance is inconsistent.');
  postArtInput(record);
  return record;
}

export function requirePostRevision(post: PostRevision, expected: number): void {
  if (post.revision !== expected)
    throw new OperationError(
      'LOCAL_CONFLICT',
      'Post changed; read the latest revision before editing, rendering or approving.',
    );
}

export function validateRender(post: PostRevision, render: PostRender): void {
  if (
    render.postId !== post.id ||
    render.brandId !== post.brand.id ||
    render.revision !== post.revision ||
    render.revisionSha256 !== post.sha256 ||
    JSON.stringify(render.input) !== JSON.stringify(postArtInput(post))
  )
    throw new OperationError(
      'LOCAL_DATA_INVALID',
      'Rendered media does not match the selected post revision.',
    );
}

export const renderHash = (render: PostRender) => sha256(JSON.stringify(render));

export function validatePostApproval(
  post: PostRevision,
  render: PostRender | undefined,
  approval: PostApproval,
): void {
  if (
    !render ||
    approval.postId !== post.id ||
    approval.brandId !== post.brand.id ||
    approval.revision !== post.revision ||
    approval.revisionSha256 !== post.sha256 ||
    approval.renderSha256 !== renderHash(render)
  )
    throw new OperationError(
      'LOCAL_DATA_INVALID',
      'Post approval does not match the rendered revision.',
    );
}

export function createPostApproval(
  post: PostRevision,
  render: PostRender,
  approvedAt: string,
): PostApproval {
  validateRender(post, render);
  return postApprovalSchema.parse({
    schemaVersion: 1,
    postId: post.id,
    brandId: post.brand.id,
    revision: post.revision,
    revisionSha256: post.sha256,
    renderSha256: renderHash(render),
    approvedAt,
  });
}
