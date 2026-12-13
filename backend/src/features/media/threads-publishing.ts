import { withFileLock } from '../../infrastructure/files/file-lock.ts';
import { OperationError } from '../../lib/operation-error.ts';
import type {
  ThreadsPublisher,
  ThreadsPublishProgress,
  ThreadsPublishInput,
} from '../../providers/threads/publish.ts';
import { markMediaGroupPublished } from './media-import.ts';
import { readMediaImportPlan, readMediaUploadRecord } from './media-import-repository.ts';
import {
  readThreadsPublicationRecord,
  threadsPublicationLockPath,
  writeThreadsPublicationRecord,
} from './threads-publishing-repository.ts';
import type { ThreadsPublicationRecord } from './schemas/threads-publishing.ts';

type ThreadsPublicationOptions = {
  text: string;
  authorized: boolean;
  retry: boolean;
  isMadeWithAi: boolean;
};

function validateText(text: string) {
  if (!text.trim() || new TextEncoder().encode(text).length > 500)
    throw new OperationError('INVALID_INPUT', 'Threads text must contain 1–500 characters.');
}

function validateUploadedGroup(
  plan: Awaited<ReturnType<typeof readMediaImportPlan>>,
  groupId: string,
  upload: Awaited<ReturnType<typeof readMediaUploadRecord>>,
) {
  const group = plan.groups.find((item) => item.id === groupId);
  if (!group)
    throw new OperationError('MEDIA_GROUP_INVALID', 'Media group is not part of this scan plan.');
  if (upload?.status !== 'uploaded')
    throw new OperationError(
      'MEDIA_UPLOAD_UNCERTAIN',
      'The media group is not fully uploaded; run media:upload first.',
    );
  if (
    upload.assets.length !== group.assets.length ||
    upload.assets.some(
      (asset, index) =>
        asset.sha256 !== group.assets[index]?.sha256 ||
        asset.status !== 'uploaded' ||
        !asset.secureUrl,
    )
  )
    throw new OperationError(
      'MEDIA_UPLOAD_UNCERTAIN',
      'The saved upload does not match the media group.',
    );
  if (group.assets.some(({ mediaKind }) => mediaKind !== 'image'))
    throw new OperationError(
      'INVALID_INPUT',
      'The Threads publisher currently supports image groups only.',
    );
  if (group.assets.length > 20)
    throw new OperationError('INVALID_INPUT', 'Threads carousels support at most 20 images.');
  return { imageUrls: upload.assets.map(({ secureUrl }) => secureUrl as string) };
}

function initialRecord(
  planId: string,
  groupId: string,
  brandId: string | null,
  existing: ThreadsPublicationRecord | undefined,
  now: string,
) {
  const carryPartial = existing?.status !== 'failed' ? existing : undefined;
  return {
    schemaVersion: 1 as const,
    planId,
    groupId,
    brandId,
    status: 'publishing' as const,
    authorizedAt: now,
    authorizedBy: 'operator' as const,
    attemptCount: (existing?.attemptCount ?? 0) + 1,
    ...(carryPartial?.profileId ? { profileId: carryPartial.profileId } : {}),
    ...(carryPartial?.containerId ? { containerId: carryPartial.containerId } : {}),
    childContainerIds: carryPartial?.childContainerIds ?? [],
    ...(carryPartial?.postId ? { postId: carryPartial.postId } : {}),
    ...(carryPartial?.postUrl ? { postUrl: carryPartial.postUrl } : {}),
    ...(carryPartial?.verification ? { verification: carryPartial.verification } : {}),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

async function saveProgress(
  stateDir: string,
  record: ThreadsPublicationRecord,
  progress: ThreadsPublishProgress,
) {
  const updated: ThreadsPublicationRecord = {
    ...record,
    ...(progress.profileId ? { profileId: progress.profileId } : {}),
    ...(progress.containerId ? { containerId: progress.containerId } : {}),
    ...(progress.childContainerIds ? { childContainerIds: progress.childContainerIds } : {}),
    ...(progress.postId ? { postId: progress.postId } : {}),
    updatedAt: new Date().toISOString(),
  };
  await writeThreadsPublicationRecord(stateDir, updated, 'replace');
  return updated;
}

async function markCatalog(
  stateDir: string,
  planId: string,
  groupId: string,
  record: ThreadsPublicationRecord,
) {
  if (!record.postId) return;
  await markMediaGroupPublished(
    stateDir,
    planId,
    groupId,
    'threads',
    record.postId,
    record.postUrl,
  );
}

export async function publishThreadsMedia(
  stateDir: string,
  planId: string,
  groupId: string,
  options: ThreadsPublicationOptions,
  publisher: ThreadsPublisher,
) {
  if (!options.authorized)
    throw new OperationError(
      'INVALID_INPUT',
      'Explicit operator authorization is required to publish to Threads.',
    );
  validateText(options.text);

  const plan = await readMediaImportPlan(stateDir, planId);
  const upload = await readMediaUploadRecord(stateDir, plan.brandId, groupId);
  const { imageUrls } = validateUploadedGroup(plan, groupId, upload);
  const lockPath = threadsPublicationLockPath(stateDir, plan.brandId, planId, groupId);

  return withFileLock(lockPath, async () => {
    const existing = await readThreadsPublicationRecord(stateDir, plan.brandId, planId, groupId);
    if (existing?.status === 'published') {
      await markCatalog(stateDir, planId, groupId, existing);
      return existing;
    }
    if (existing?.status === 'uncertain')
      throw new OperationError(
        'THREADS_PUBLISH_UNCERTAIN',
        'The previous Threads outcome is uncertain; reconcile the post ID before retrying.',
      );
    if (existing?.status === 'publishing')
      throw new OperationError(
        'THREADS_PUBLISH_CONFLICT',
        'A Threads publication is already in progress.',
      );
    if (existing?.status === 'failed' && !options.retry)
      throw new OperationError(
        'THREADS_PUBLISH_FAILED',
        'The previous Threads publication failed; pass --retry yes only after reviewing it.',
      );

    const now = new Date().toISOString();
    let record: ThreadsPublicationRecord = initialRecord(
      planId,
      groupId,
      plan.brandId,
      existing,
      now,
    );
    await writeThreadsPublicationRecord(stateDir, record, existing ? 'replace' : 'create');

    try {
      const input: ThreadsPublishInput =
        imageUrls.length === 1
          ? {
              mediaType: 'IMAGE',
              imageUrl: imageUrls[0] as string,
              text: options.text,
              isMadeWithAi: options.isMadeWithAi,
            }
          : {
              mediaType: 'CAROUSEL',
              imageUrls,
              text: options.text,
              isMadeWithAi: options.isMadeWithAi,
            };
      const result = await publisher.publish(input, {
        onProgress: async (progress) => {
          record = await saveProgress(stateDir, record, progress);
        },
      });
      record = {
        ...record,
        status: 'published',
        profileId: result.profileId,
        containerId: result.containerId,
        childContainerIds: result.childContainerIds,
        postId: result.postId,
        postUrl: result.verification.permalink,
        verification: result.verification,
        updatedAt: new Date().toISOString(),
      };
      await writeThreadsPublicationRecord(stateDir, record, 'replace');
      await markCatalog(stateDir, planId, groupId, record);
      return record;
    } catch (error) {
      if (!(error instanceof OperationError)) throw error;
      const uncertain =
        error.code === 'PROVIDER_UNAVAILABLE' || error.code === 'PROVIDER_INVALID_OUTPUT';
      const errorCode =
        error.code === 'PROVIDER_AUTH' ||
        error.code === 'PROVIDER_QUOTA' ||
        error.code === 'PROVIDER_REJECTED' ||
        error.code === 'PROVIDER_INVALID_OUTPUT' ||
        error.code === 'PROVIDER_UNAVAILABLE'
          ? error.code
          : undefined;
      if (!errorCode) throw error;
      record = {
        ...record,
        status: uncertain ? 'uncertain' : 'failed',
        errorCode,
        updatedAt: new Date().toISOString(),
      };
      await writeThreadsPublicationRecord(stateDir, record, 'replace');
      throw new OperationError(
        uncertain ? 'THREADS_PUBLISH_UNCERTAIN' : 'THREADS_PUBLISH_FAILED',
        error.message,
      );
    }
  });
}

export async function reconcileThreadsMedia(
  stateDir: string,
  planId: string,
  groupId: string,
  postId: string,
  publisher: ThreadsPublisher,
) {
  const plan = await readMediaImportPlan(stateDir, planId);
  const lockPath = threadsPublicationLockPath(stateDir, plan.brandId, planId, groupId);
  return withFileLock(lockPath, async () => {
    const existing = await readThreadsPublicationRecord(stateDir, plan.brandId, planId, groupId);
    if (!existing)
      throw new OperationError(
        'THREADS_PUBLICATION_NOT_FOUND',
        'No Threads publication record exists for this media group.',
      );
    if (existing.status === 'published') {
      await markCatalog(stateDir, planId, groupId, existing);
      return existing;
    }
    if (existing.status !== 'uncertain')
      throw new OperationError(
        'THREADS_PUBLISH_CONFLICT',
        'Only an uncertain Threads publication can be reconciled.',
      );

    const verification = await publisher.verify(postId);
    const record: ThreadsPublicationRecord = {
      ...existing,
      status: 'published',
      postId,
      postUrl: verification.permalink,
      verification,
      updatedAt: new Date().toISOString(),
    };
    await writeThreadsPublicationRecord(stateDir, record, 'replace');
    await markCatalog(stateDir, planId, groupId, record);
    return record;
  });
}
