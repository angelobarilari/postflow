import { resolve } from 'node:path';
import { readJson, writeJsonAtomic } from '../../infrastructure/files/json-file.ts';
import { OperationError } from '../../lib/operation-error.ts';
import {
  threadsPublicationRecordSchema,
  type ThreadsPublicationRecord,
} from './schemas/threads-publishing.ts';

function assertPlanId(planId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(planId))
    throw new OperationError('INVALID_INPUT', 'Invalid media plan ID.');
}

function assertGroupId(groupId: string) {
  if (!/^media-[a-f0-9]{16}$/.test(groupId))
    throw new OperationError('INVALID_INPUT', 'Invalid media group ID.');
}

function publicationDirectory(stateDir: string, brandId: string | null, planId: string) {
  assertPlanId(planId);
  return resolve(stateDir, 'media', 'threads', brandId ?? 'unassigned', planId);
}

export async function readThreadsPublicationRecord(
  stateDir: string,
  brandId: string | null,
  planId: string,
  groupId: string,
) {
  assertGroupId(groupId);
  return readJson(
    resolve(publicationDirectory(stateDir, brandId, planId), `${groupId}.json`),
    threadsPublicationRecordSchema,
  );
}

export async function writeThreadsPublicationRecord(
  stateDir: string,
  record: ThreadsPublicationRecord,
  mode: 'create' | 'replace',
) {
  assertGroupId(record.groupId);
  await writeJsonAtomic(
    resolve(
      publicationDirectory(stateDir, record.brandId, record.planId),
      `${record.groupId}.json`,
    ),
    record,
    mode,
  );
}

export function threadsPublicationLockPath(
  stateDir: string,
  brandId: string | null,
  planId: string,
  groupId: string,
) {
  assertGroupId(groupId);
  return resolve(publicationDirectory(stateDir, brandId, planId), `${groupId}.lock`);
}
