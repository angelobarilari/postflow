import { resolve } from 'node:path';
import { readJson, writeJsonAtomic } from '../../infrastructure/files/json-file.ts';
import { OperationError } from '../../lib/operation-error.ts';
import {
  mediaGroupCatalogRecordSchema,
  mediaImportPlanSchema,
  mediaUploadRecordSchema,
  type MediaGroupCatalogRecord,
  type MediaImportPlan,
  type MediaUploadRecord,
} from './schemas/media-import.ts';

function assertPlanId(planId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(planId))
    throw new OperationError('INVALID_INPUT', 'Invalid media plan ID.');
}

function assertGroupId(groupId: string) {
  if (!/^media-[a-f0-9]{16}$/.test(groupId))
    throw new OperationError('INVALID_INPUT', 'Invalid media group ID.');
}

function planPath(stateDir: string, planId: string) {
  assertPlanId(planId);
  return resolve(stateDir, 'media', 'plans', `${planId}.json`);
}

function uploadDirectory(stateDir: string, brandId: string | null) {
  return resolve(stateDir, 'media', 'uploads', brandId ?? 'unassigned');
}

export async function saveMediaImportPlan(stateDir: string, plan: MediaImportPlan) {
  await writeJsonAtomic(planPath(stateDir, plan.id), plan);
}

export async function readMediaImportPlan(stateDir: string, planId: string) {
  const plan = await readJson(planPath(stateDir, planId), mediaImportPlanSchema);
  if (!plan) throw new OperationError('MEDIA_PLAN_NOT_FOUND', 'Media scan plan was not found.');
  return plan;
}

export async function readMediaUploadRecord(
  stateDir: string,
  brandId: string | null,
  groupId: string,
) {
  assertGroupId(groupId);
  return readJson(
    resolve(uploadDirectory(stateDir, brandId), `${groupId}.json`),
    mediaUploadRecordSchema,
  );
}

export async function writeMediaUploadRecord(
  stateDir: string,
  record: MediaUploadRecord,
  mode: 'create' | 'replace',
) {
  assertGroupId(record.groupId);
  await writeJsonAtomic(
    resolve(uploadDirectory(stateDir, record.brandId), `${record.groupId}.json`),
    record,
    mode,
  );
}

export async function readMediaGroupCatalogRecord(
  stateDir: string,
  brandId: string | null,
  groupId: string,
) {
  assertGroupId(groupId);
  return readJson(
    resolve(stateDir, 'media', 'catalog', brandId ?? 'unassigned', `${groupId}.json`),
    mediaGroupCatalogRecordSchema,
  );
}

export async function writeMediaGroupCatalogRecord(
  stateDir: string,
  record: MediaGroupCatalogRecord,
  mode: 'create' | 'replace',
) {
  assertGroupId(record.groupId);
  await writeJsonAtomic(
    resolve(stateDir, 'media', 'catalog', record.brandId ?? 'unassigned', `${record.groupId}.json`),
    record,
    mode,
  );
}

export function mediaUploadLockPath(stateDir: string, brandId: string | null, groupId: string) {
  assertGroupId(groupId);
  return resolve(uploadDirectory(stateDir, brandId), `${groupId}.lock`);
}
