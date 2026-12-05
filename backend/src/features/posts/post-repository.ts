import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import {
  postCopySchema,
  postRevisionSchema,
  postIdSchema,
  type PostRevision,
} from '@postflow/contracts/posts';
import { revisionNumberSchema } from '@postflow/contracts/drafts';
import { readJson, writeJsonAtomic } from '../../infrastructure/files/json-file.ts';
import { readDirectory } from '../../infrastructure/files/directory.ts';
import { withFileLock } from '../../infrastructure/files/file-lock.ts';
import { OperationError } from '../../lib/operation-error.ts';
import { brandDirectory } from '../brands/brand-files.ts';
import { brandRepository } from '../brands/brand-repository.ts';
import { postDirectory } from './post-files.ts';
import { validatePostText } from './editorial-validation.ts';
import { contentFingerprint } from '../../lib/content-fingerprint.ts';
import { createPostRevision, requirePostRevision, validatePostRevision } from './post-rules.ts';

export function postRepository(stateDir: string) {
  async function history(brandId: string, id: string): Promise<PostRevision[]> {
    const root = postDirectory(stateDir, brandId, id);
    await brandRepository(stateDir).get(brandId);
    const entries = (await readDirectory(resolve(root, 'revisions'))).filter((entry) =>
      entry.name.endsWith('.json'),
    );
    if (!entries.length)
      throw new OperationError('POST_NOT_FOUND', 'Post not found in this brand.');
    const numbers = entries
      .map((entry) => {
        const number = Number(entry.name.slice(0, -5));
        if (
          !entry.isFile() ||
          !/^[1-9]\d*\.json$/.test(entry.name) ||
          !Number.isSafeInteger(number)
        )
          throw new OperationError('LOCAL_DATA_INVALID', 'Unexpected post revision file.');
        return number;
      })
      .sort((a, b) => a - b);
    const records: PostRevision[] = [];
    for (const number of numbers) {
      const record = await readJson(
        resolve(root, 'revisions', `${number}.json`),
        postRevisionSchema,
      );
      if (!record) throw new OperationError('LOCAL_DATA_INVALID', 'Post revision disappeared.');
      records.push(validatePostRevision(record, brandId, id, number, records[records.length - 1]));
    }
    return records;
  }

  async function get(brandId: string, id: string, revision?: number): Promise<PostRevision> {
    if (revision !== undefined) revisionNumberSchema.parse(revision);
    const revisions = await history(brandId, id);
    const record =
      revision === undefined ? revisions[revisions.length - 1] : revisions[revision - 1];
    if (!record) throw new OperationError('REVISION_NOT_FOUND', 'Post revision not found.');
    return record;
  }

  async function withCurrent<T>(
    brandId: string,
    id: string,
    operation: (post: PostRevision) => Promise<T>,
  ): Promise<T> {
    await get(brandId, id);
    return withFileLock(resolve(postDirectory(stateDir, brandId, id), 'post.lock'), async () =>
      operation(await get(brandId, id)),
    );
  }

  async function list(brandId: string) {
    await brandRepository(stateDir).get(brandId);
    const entries = await readDirectory(resolve(brandDirectory(stateDir, brandId), 'posts'));
    const records: PostRevision[] = [];
    for (const entry of entries.filter((entry) => entry.isDirectory())) {
      if (!postIdSchema.safeParse(entry.name).success)
        throw new OperationError('LOCAL_DATA_INVALID', 'Unexpected post directory.');
      try {
        records.push(await get(brandId, entry.name));
      } catch (error) {
        if (!(error instanceof OperationError && error.code === 'POST_NOT_FOUND')) throw error;
      }
    }
    return records.sort(
      (a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id),
    );
  }

  async function assertUnique(brandId: string, caption: string, excludedId?: string) {
    const fingerprint = contentFingerprint(caption);
    for (const post of await list(brandId)) {
      if (post.id === excludedId) continue;
      if (
        (await history(brandId, post.id)).some(
          (record) => contentFingerprint(record.copy.caption) === fingerprint,
        )
      )
        throw new OperationError(
          'DUPLICATE_CONTENT',
          'This caption already exists in this brand/channel history.',
        );
    }
  }
  const withBrand = <T>(brandId: string, action: () => Promise<T>) =>
    withFileLock(resolve(brandDirectory(stateDir, brandId), 'posts.lock'), action);

  return {
    get,
    history,
    withCurrent,
    list,
    assertUnique,
    async create(brandId: string, raw: unknown) {
      const copy = postCopySchema.parse(raw);
      const brand = await brandRepository(stateDir).get(brandId);
      return withBrand(brandId, async () => {
        await assertUnique(brandId, copy.caption);
        const record = createPostRevision(randomUUID(), brand, copy, new Date().toISOString());
        await writeJsonAtomic(
          resolve(postDirectory(stateDir, brandId, record.id), 'revisions/1.json'),
          record,
        );
        return record;
      });
    },
    async commitGenerated(record: PostRevision) {
      if (record.source !== 'GENERATED' || record.revision !== 1)
        throw new OperationError('INVALID_INPUT', 'Expected a generated origin revision.');
      validatePostRevision(record, record.brand.id, record.id, 1);
      return withBrand(record.brand.id, async () => {
        const file = resolve(
          postDirectory(stateDir, record.brand.id, record.id),
          'revisions/1.json',
        );
        const existing = await readJson(file, postRevisionSchema);
        if (existing) {
          if (JSON.stringify(existing) !== JSON.stringify(record))
            throw new OperationError(
              'LOCAL_CONFLICT',
              'Generated post ID has different source data.',
            );
          return existing;
        }
        if (validatePostText(record).some((issue) => issue.severity === 'ERROR'))
          throw new OperationError(
            'EDITORIAL_BLOCKED',
            'Saved Instagram response failed editorial preflight.',
          );
        await assertUnique(record.brand.id, record.copy.caption);
        await writeJsonAtomic(file, record);
        return record;
      });
    },
    async edit(brandId: string, id: string, expectedRevision: number, raw: unknown) {
      revisionNumberSchema.parse(expectedRevision);
      const copy = postCopySchema.parse(raw);
      return withBrand(brandId, () =>
        withCurrent(brandId, id, async (current) => {
          requirePostRevision(current, expectedRevision);
          await assertUnique(brandId, copy.caption, id);
          const next = createPostRevision(
            id,
            current.brand,
            copy,
            new Date().toISOString(),
            current,
          );
          await writeJsonAtomic(
            resolve(postDirectory(stateDir, brandId, id), 'revisions', `${next.revision}.json`),
            next,
          );
          return next;
        }),
      );
    },
  };
}
