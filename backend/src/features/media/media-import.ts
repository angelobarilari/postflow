import { createReadStream } from 'node:fs';
import { lstat, realpath } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { withFileLock } from '../../infrastructure/files/file-lock.ts';
import { hasFileCode } from '../../infrastructure/files/json-file.ts';
import { OperationError } from '../../lib/operation-error.ts';
import { scanMediaDirectory } from './media-file-scanner.ts';
import { createMediaImportPlan } from './media-planning.ts';
import {
  mediaUploadLockPath,
  readMediaGroupCatalogRecord,
  readMediaImportPlan,
  readMediaUploadRecord,
  saveMediaImportPlan,
  writeMediaGroupCatalogRecord,
  writeMediaUploadRecord,
} from './media-import-repository.ts';
import type {
  MediaAssetPlan,
  MediaImportPlan,
  MediaGroupCatalogRecord,
  MediaUploadRecord,
} from './schemas/media-import.ts';
import type { PublicationDestination } from './schemas/media-import.ts';

type CloudUploadRequest = {
  filePath: string;
  resourceType: MediaAssetPlan['mediaKind'];
  folder: string;
  publicId: string;
  tags: string[];
};
type CloudUploadResult = { publicId: string; secureUrl: string; bytes: number };
type CloudUpload = (request: CloudUploadRequest) => Promise<CloudUploadResult>;

async function validateSourceFiles(
  plan: MediaImportPlan,
  group: MediaImportPlan['groups'][number],
) {
  const root = await realpath(plan.sourceDirectory).catch((error: unknown) => {
    if (hasFileCode(error, 'ENOENT'))
      throw new OperationError(
        'MEDIA_SOURCE_CHANGED',
        'The scanned source directory no longer exists.',
      );
    throw error;
  });
  if (root !== plan.sourceDirectory)
    throw new OperationError(
      'MEDIA_SOURCE_CHANGED',
      'The scanned source directory changed after planning.',
    );

  const files: Array<{ asset: MediaAssetPlan; filePath: string }> = [];
  for (const asset of group.assets) {
    const filePath = resolve(root, asset.relativePath);
    const relativePath = relative(root, filePath);
    if (
      !relativePath ||
      relativePath === '..' ||
      relativePath.startsWith(`..${sep}`) ||
      isAbsolute(relativePath)
    )
      throw new OperationError(
        'MEDIA_SOURCE_CHANGED',
        'A planned media path is outside the source directory.',
      );
    const info = await lstat(filePath).catch((error: unknown) => {
      if (hasFileCode(error, 'ENOENT'))
        throw new OperationError('MEDIA_SOURCE_CHANGED', 'A planned media file no longer exists.');
      throw error;
    });
    if (!info.isFile() || info.isSymbolicLink() || info.size !== asset.sizeBytes)
      throw new OperationError(
        'MEDIA_SOURCE_CHANGED',
        'A planned media file changed after scanning.',
      );
    const hash = createHash('sha256');
    for await (const chunk of createReadStream(filePath)) hash.update(chunk);
    if (hash.digest('hex') !== asset.sha256)
      throw new OperationError(
        'MEDIA_SOURCE_CHANGED',
        'A planned media file changed after scanning.',
      );
    files.push({ asset, filePath });
  }
  return files;
}

function uploadIdentity(value: string) {
  const normalized = value
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return normalized || 'media';
}

function initialRecord(plan: MediaImportPlan, groupId: string): MediaUploadRecord {
  const group = plan.groups.find((item) => item.id === groupId);
  if (!group)
    throw new OperationError('MEDIA_GROUP_INVALID', 'Media group is not part of this scan plan.');
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    groupId,
    planId: plan.id,
    brandId: plan.brandId,
    status: 'uploading',
    createdAt: now,
    updatedAt: now,
    assets: group.assets.map((asset) => ({
      order: asset.order,
      fileName: asset.fileName,
      sha256: asset.sha256,
      status: 'pending',
    })),
  };
}

export async function scanMediaImport(
  stateDir: string,
  sourceDirectory: string,
  brandId: string | null,
) {
  if (brandId !== null && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(brandId))
    throw new OperationError('INVALID_INPUT', 'Brand must be a lowercase slug.');
  const scanned = await scanMediaDirectory(sourceDirectory);
  if (scanned.scannedFiles.length === 0)
    throw new OperationError(
      'INVALID_INPUT',
      'No supported local image or video files were found.',
    );
  const plan = createMediaImportPlan({ ...scanned, brandId });
  await saveMediaImportPlan(stateDir, plan);
  return plan;
}

export async function markMediaGroupPublished(
  stateDir: string,
  planId: string,
  groupId: string,
  destination: PublicationDestination,
  postId?: string,
  postUrl?: string,
) {
  const plan = await readMediaImportPlan(stateDir, planId);
  const group = plan.groups.find((item) => item.id === groupId);
  if (!group)
    throw new OperationError('MEDIA_GROUP_INVALID', 'Media group is not part of this scan plan.');

  return withFileLock(mediaUploadLockPath(stateDir, plan.brandId, groupId), async () => {
    const existing = await readMediaGroupCatalogRecord(stateDir, plan.brandId, groupId);
    const assets = group.assets.map(({ order, fileName, sha256 }) => ({ order, fileName, sha256 }));
    if (
      existing &&
      (existing.label !== group.label ||
        existing.assets.length !== assets.length ||
        existing.assets.some(
          (asset, index) =>
            asset.order !== assets[index]?.order ||
            asset.fileName !== assets[index]?.fileName ||
            asset.sha256 !== assets[index]?.sha256,
        ))
    )
      throw new OperationError(
        'LOCAL_DATA_INVALID',
        'Saved publication state does not match the scan plan.',
      );

    const now = new Date().toISOString();
    const record: MediaGroupCatalogRecord = existing ?? {
      schemaVersion: 1 as const,
      groupId,
      label: group.label,
      brandId: plan.brandId,
      assets,
      destinations: {},
      updatedAt: now,
    };
    const previousDestination = record.destinations[destination];
    const savedPostId = postId ?? previousDestination?.postId;
    const savedPostUrl = postUrl ?? previousDestination?.postUrl;
    record.destinations[destination] = {
      status: 'published',
      recordedAt: now,
      recordedBy: 'operator',
      ...(savedPostId ? { postId: savedPostId } : {}),
      ...(savedPostUrl ? { postUrl: savedPostUrl } : {}),
    };
    record.updatedAt = now;
    await writeMediaGroupCatalogRecord(stateDir, record, existing ? 'replace' : 'create');
    return record;
  });
}

export async function uploadMediaGroup(
  stateDir: string,
  planId: string,
  groupId: string,
  upload: CloudUpload,
) {
  const plan = await readMediaImportPlan(stateDir, planId);
  const group = plan.groups.find((item) => item.id === groupId);
  if (!group)
    throw new OperationError('MEDIA_GROUP_INVALID', 'Media group is not part of this scan plan.');
  if (group.issues.length > 0 || group.assets.length < 1 || group.assets.length > 4)
    throw new OperationError(
      'MEDIA_GROUP_INVALID',
      'This group needs review before upload; each set must contain one to four valid, uniquely ordered files.',
    );

  return withFileLock(mediaUploadLockPath(stateDir, plan.brandId, groupId), async () => {
    const files = await validateSourceFiles(plan, group);
    const catalogRecord = await readMediaGroupCatalogRecord(stateDir, plan.brandId, groupId);
    let record = await readMediaUploadRecord(stateDir, plan.brandId, groupId);
    if (
      record &&
      record.assets.length === group.assets.length &&
      record.assets.every(
        (saved, index) =>
          saved.order === group.assets[index]?.order &&
          saved.fileName === group.assets[index]?.fileName &&
          saved.sha256 === group.assets[index]?.sha256,
      )
    ) {
      if (record.assets.every((asset) => asset.status === 'uploaded')) {
        if (record.status !== 'uploaded') {
          record.status = 'uploaded';
          record.updatedAt = new Date().toISOString();
          await writeMediaUploadRecord(stateDir, record, 'replace');
        }
        return record;
      }
      if (
        record.status === 'uploaded' ||
        record.status === 'uncertain' ||
        record.status === 'uploading' ||
        record.assets.some((asset) => asset.status === 'uncertain' || asset.status === 'uploading')
      )
        throw new OperationError(
          'MEDIA_UPLOAD_UNCERTAIN',
          'A previous upload may have reached Cloudinary. Check the Cloudinary Media Library before taking further action.',
        );
    } else if (record) {
      throw new OperationError(
        'LOCAL_DATA_INVALID',
        'Saved media upload state does not match the scan plan.',
      );
    }

    if (!record) {
      record = initialRecord(plan, groupId);
      await writeMediaUploadRecord(stateDir, record, 'create');
    } else {
      record = {
        ...record,
        planId: plan.id,
        status: 'uploading',
        updatedAt: new Date().toISOString(),
        assets: record.assets.map((asset) =>
          asset.status === 'failed' ? { ...asset, status: 'pending', errorCode: undefined } : asset,
        ),
      };
      await writeMediaUploadRecord(stateDir, record, 'replace');
    }

    const folder = `postflow/${plan.brandId ?? 'unassigned'}/${group.id}`;
    for (const { asset, filePath } of files) {
      const state = record.assets.find((item) => item.order === asset.order);
      if (!state || state.status === 'uploaded') continue;
      state.status = 'uploading';
      state.errorCode = undefined;
      record.status = 'uploading';
      record.updatedAt = new Date().toISOString();
      await writeMediaUploadRecord(stateDir, record, 'replace');
      let result: CloudUploadResult;
      try {
        result = await upload({
          filePath,
          resourceType: asset.mediaKind,
          folder,
          publicId: `${String(asset.order).padStart(2, '0')}-${uploadIdentity(asset.fileName)}`,
          tags: [
            'postflow',
            `brand_${plan.brandId ?? 'unassigned'}`,
            `set_${group.id}`,
            `asset_${String(asset.order).padStart(2, '0')}`,
            ...(Object.values(catalogRecord?.destinations ?? {}).some(
              (destination) => destination?.status === 'published',
            )
              ? ['posted']
              : []),
            ...(['instagram', 'threads', 'linkedin'] as const).flatMap((destination) =>
              catalogRecord?.destinations[destination]?.status === 'published'
                ? [`${destination}_posted`]
                : [],
            ),
          ],
        });
      } catch (error) {
        const uncertain =
          error instanceof OperationError && error.code === 'MEDIA_UPLOAD_UNCERTAIN';
        state.status = uncertain ? 'uncertain' : 'failed';
        state.errorCode = uncertain ? 'MEDIA_UPLOAD_UNCERTAIN' : 'MEDIA_UPLOAD_FAILED';
        record.status = uncertain ? 'uncertain' : 'failed';
        record.updatedAt = new Date().toISOString();
        await writeMediaUploadRecord(stateDir, record, 'replace');
        if (error instanceof OperationError) throw error;
        throw new OperationError(
          'MEDIA_UPLOAD_UNCERTAIN',
          'Cloudinary upload outcome could not be confirmed; inspect Cloudinary before retrying.',
        );
      }
      state.status = 'uploaded';
      state.publicId = result.publicId;
      state.secureUrl = result.secureUrl;
      state.bytes = result.bytes;
      state.errorCode = undefined;
      record.updatedAt = new Date().toISOString();
      await writeMediaUploadRecord(stateDir, record, 'replace');
    }

    record.status = 'uploaded';
    record.updatedAt = new Date().toISOString();
    await writeMediaUploadRecord(stateDir, record, 'replace');
    return record;
  });
}

export type { CloudUpload, CloudUploadRequest, CloudUploadResult };
