import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanMediaImport, uploadMediaGroup } from '../../../src/features/media/media-import.ts';
import {
  publishThreadsMedia,
  reconcileThreadsMedia,
} from '../../../src/features/media/threads-publishing.ts';
import { readThreadsPublicationRecord } from '../../../src/features/media/threads-publishing-repository.ts';
import { OperationError } from '../../../src/lib/operation-error.ts';
import type { ThreadsPublisher } from '../../../src/providers/threads/publish.ts';

async function setupMedia() {
  const root = await mkdtemp(join(tmpdir(), 'postflow-threads-'));
  const source = join(root, 'downloads');
  const state = join(root, 'state');
  await mkdir(source);
  await writeFile(join(source, 'sample.jpg'), 'one');
  await writeFile(join(source, 'sample (2).jpg'), 'two');
  const plan = await scanMediaImport(state, source, 'test-brand');
  const group = plan.groups[0];
  assert.ok(group);
  await uploadMediaGroup(state, plan.id, group.id, async ({ publicId }) => ({
    publicId,
    secureUrl: `https://cdn.example.test/${publicId}.jpg`,
    bytes: 3,
  }));
  return { root, state, plan, group };
}

test('publishes a media group once and persists the remote result', async () => {
  const { root, state, plan, group } = await setupMedia();
  try {
    let calls = 0;
    const publisher: ThreadsPublisher = {
      publish: async (_input, options) => {
        calls += 1;
        await options?.onProgress?.({
          profileId: 'profile-1',
          containerId: 'carousel-1',
          childContainerIds: ['child-1', 'child-2'],
          postId: 'post-1',
        });
        return {
          profileId: 'profile-1',
          containerId: 'carousel-1',
          childContainerIds: ['child-1', 'child-2'],
          postId: 'post-1',
          verification: {
            id: 'post-1',
            mediaType: 'CAROUSEL_ALBUM',
            permalink: 'https://www.threads.com/@test/post/post-1',
          },
        };
      },
      verify: async () => ({ id: 'post-1' }),
    };
    const options = {
      text: 'A reviewed caption',
      authorized: true,
      retry: false,
      isMadeWithAi: false,
    };

    const first = await publishThreadsMedia(state, plan.id, group.id, options, publisher);
    const second = await publishThreadsMedia(state, plan.id, group.id, options, publisher);
    assert.equal(calls, 1);
    assert.equal(first.status, 'published');
    assert.equal(second.status, 'published');
    assert.equal(second.postId, 'post-1');
    assert.deepEqual(second.childContainerIds, ['child-1', 'child-2']);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('persists uncertain outcomes and reconciles a verified remote post', async () => {
  const { root, state, plan, group } = await setupMedia();
  try {
    const uncertainPublisher: ThreadsPublisher = {
      publish: async (_input, options) => {
        await options?.onProgress?.({
          profileId: 'profile-1',
          containerId: 'carousel-1',
          childContainerIds: ['child-1', 'child-2'],
        });
        throw new OperationError('PROVIDER_UNAVAILABLE', 'The Threads response was not confirmed.');
      },
      verify: async () => ({ id: 'post-1' }),
    };
    await assert.rejects(
      publishThreadsMedia(
        state,
        plan.id,
        group.id,
        {
          text: 'A reviewed caption',
          authorized: true,
          retry: false,
          isMadeWithAi: false,
        },
        uncertainPublisher,
      ),
      (error) => error instanceof OperationError && error.code === 'THREADS_PUBLISH_UNCERTAIN',
    );

    const uncertain = await readThreadsPublicationRecord(state, plan.brandId, plan.id, group.id);
    assert.equal(uncertain?.status, 'uncertain');
    assert.equal(uncertain?.containerId, 'carousel-1');

    const reconciled = await reconcileThreadsMedia(state, plan.id, group.id, 'post-1', {
      publish: async () => assert.fail('reconciliation must not publish'),
      verify: async (postId) => ({
        id: postId,
        permalink: 'https://www.threads.com/@test/post/post-1',
        username: 'test',
      }),
    });
    assert.equal(reconciled.status, 'published');
    assert.equal(reconciled.postId, 'post-1');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('requires explicit retry after a definitive provider rejection', async () => {
  const { root, state, plan, group } = await setupMedia();
  try {
    let attempts = 0;
    const rejectedPublisher: ThreadsPublisher = {
      publish: async () => {
        attempts += 1;
        if (attempts > 1)
          return {
            profileId: 'profile-1',
            containerId: 'container-2',
            childContainerIds: ['child-1', 'child-2'],
            postId: 'post-2',
            verification: { id: 'post-2' },
          };
        throw new OperationError('PROVIDER_REJECTED', 'Threads rejected the request.');
      },
      verify: async () => ({ id: 'post-1' }),
    };
    const options = {
      text: 'A reviewed caption',
      authorized: true,
      retry: false,
      isMadeWithAi: false,
    };
    await assert.rejects(
      publishThreadsMedia(state, plan.id, group.id, options, rejectedPublisher),
      (error) => error instanceof OperationError && error.code === 'THREADS_PUBLISH_FAILED',
    );
    await assert.rejects(
      publishThreadsMedia(state, plan.id, group.id, options, rejectedPublisher),
      (error) => error instanceof OperationError && error.code === 'THREADS_PUBLISH_FAILED',
    );
    const retried = await publishThreadsMedia(
      state,
      plan.id,
      group.id,
      { ...options, retry: true },
      rejectedPublisher,
    );
    assert.equal(attempts, 2);
    assert.equal(retried.status, 'published');
    assert.equal(retried.postId, 'post-2');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
