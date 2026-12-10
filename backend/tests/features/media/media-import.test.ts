import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  markMediaGroupPublished,
  scanMediaImport,
  uploadMediaGroup,
} from '../../../src/features/media/media-import.ts';
import { OperationError } from '../../../src/lib/operation-error.ts';

async function setupMedia() {
  const root = await mkdtemp(join(tmpdir(), 'postflow-media-'));
  const source = join(root, 'downloads');
  const state = join(root, 'state');
  await mkdir(source);
  const mediaFiles = [
    ['bedroom.jpg', 'bedroom-one'],
    ['bedroom (2).jpg', 'bedroom-two'],
    ['theater.jpg', 'theater-one'],
    ['theater (2).jpg', 'theater-two'],
  ] as const;
  for (const [fileName, contents] of mediaFiles) {
    await writeFile(join(source, fileName), contents);
  }
  return { root, source, state };
}

test('scan, published-network state and upload tags stay per group and idempotent', async () => {
  const { root, source, state } = await setupMedia();
  try {
    const plan = await scanMediaImport(state, source, 'minh-anh');
    const bedroom = plan.groups.find(({ label }) => label === 'bedroom');
    const theater = plan.groups.find(({ label }) => label === 'theater');
    assert.ok(bedroom);
    assert.ok(theater);
    await markMediaGroupPublished(state, plan.id, bedroom.id, 'instagram');
    await markMediaGroupPublished(state, plan.id, theater.id, 'threads');

    const requests: Array<{ tags: string[]; publicId: string }> = [];
    const upload = async ({ tags, publicId }: { tags: string[]; publicId: string }) => {
      requests.push({ tags, publicId });
      return { publicId, secureUrl: `https://res.cloudinary.com/test/${publicId}.jpg`, bytes: 12 };
    };
    const bedroomResult = await uploadMediaGroup(state, plan.id, bedroom.id, upload);
    const theaterResult = await uploadMediaGroup(state, plan.id, theater.id, upload);
    assert.equal(bedroomResult.status, 'uploaded');
    assert.equal(theaterResult.status, 'uploaded');
    assert.equal(requests.length, 4);
    const bedroomTags = requests.find(({ tags }) => tags.includes(`set_${bedroom.id}`))?.tags;
    const theaterTags = requests.find(({ tags }) => tags.includes(`set_${theater.id}`))?.tags;
    assert.ok(bedroomTags?.includes('posted') && bedroomTags.includes('instagram_posted'));
    assert.ok(!bedroomTags?.includes('threads_posted'));
    assert.ok(theaterTags?.includes('posted') && theaterTags.includes('threads_posted'));
    assert.ok(!theaterTags?.includes('instagram_posted'));
    assert.deepEqual(
      (
        await uploadMediaGroup(state, plan.id, bedroom.id, async () => {
          assert.fail('an already uploaded group must not be sent again');
        })
      ).assets.map(({ status }) => status),
      ['uploaded', 'uploaded'],
    );
    assert.equal(requests.length, 4);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('an uncertain remote upload is persisted and never retried automatically', async () => {
  const { root, source, state } = await setupMedia();
  try {
    const plan = await scanMediaImport(state, source, null);
    const bedroom = plan.groups.find(({ label }) => label === 'bedroom');
    assert.ok(bedroom);
    let attempts = 0;
    await assert.rejects(
      uploadMediaGroup(state, plan.id, bedroom.id, async () => {
        attempts += 1;
        throw new OperationError('MEDIA_UPLOAD_UNCERTAIN', 'uncertain test result');
      }),
      (error) => error instanceof OperationError && error.code === 'MEDIA_UPLOAD_UNCERTAIN',
    );
    await assert.rejects(
      uploadMediaGroup(state, plan.id, bedroom.id, async () => {
        attempts += 1;
        return { publicId: 'unexpected', secureUrl: 'https://example.test/asset.jpg', bytes: 1 };
      }),
      (error) => error instanceof OperationError && error.code === 'MEDIA_UPLOAD_UNCERTAIN',
    );
    assert.equal(attempts, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('changed local files block upload before the remote adapter is called', async () => {
  const { root, source, state } = await setupMedia();
  try {
    const plan = await scanMediaImport(state, source, null);
    const bedroom = plan.groups.find(({ label }) => label === 'bedroom');
    assert.ok(bedroom);
    await writeFile(join(source, 'bedroom.jpg'), 'changed-content');
    let attempts = 0;
    await assert.rejects(
      uploadMediaGroup(state, plan.id, bedroom.id, async () => {
        attempts += 1;
        return { publicId: 'unexpected', secureUrl: 'https://example.test/asset.jpg', bytes: 1 };
      }),
      (error) => error instanceof OperationError && error.code === 'MEDIA_SOURCE_CHANGED',
    );
    assert.equal(attempts, 0);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
