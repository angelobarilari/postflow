import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, readdir, mkdir, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { postCopySchema, completePostExportSchema } from '@postflow/contracts/posts';
import { postRepository } from '../../src/features/posts/post-repository.ts';
import { readCompletePost } from '../../src/features/posts/read-post.ts';
import { renderPost } from '../../src/features/posts/render-post.ts';
import { approvePost } from '../../src/features/posts/approve-post.ts';
import { exportPost } from '../../src/features/posts/export-post.ts';
import { postDirectory } from '../../src/features/posts/post-files.ts';
import { sha256 } from '../../src/features/posts/post-rules.ts';
import { brandRepository } from '../../src/features/brands/brand-repository.ts';
import { postCommands } from '../../src/features/posts/post-commands.ts';
import { parseArguments } from '../../src/config/cli-arguments.ts';
import { OperationError, type OperationCode } from '../../src/lib/operation-error.ts';
import { stateDirectory, context } from '../support/local-fixtures.ts';

const fixture = async (name = 'instagram-post.json') =>
  postCopySchema.parse(
    JSON.parse(
      await readFile(fileURLToPath(new URL(`../../fixtures/${name}`, import.meta.url)), 'utf8'),
    ),
  );
const code = (expected: OperationCode) => (error: unknown) =>
  error instanceof OperationError && error.code === expected;
async function setup() {
  const state = stateDirectory();
  await brandRepository(state).importContext('a', context);
  await brandRepository(state).importContext('b', { ...context, name: 'Other brand' });
  const copy = await fixture();
  const repo = postRepository(state);
  const post = await repo.create('a', copy);
  return { state, copy, repo, post, id: post.id, directory: postDirectory(state, 'a', post.id) };
}

test('manual posts preserve canonical copy and original context without provider metadata or usage', async () => {
  const { state, repo, post, copy, directory } = await setup();
  assert.equal(post.source, 'MANUAL');
  assert.equal(post.platform, 'instagram');
  assert.deepEqual(post.copy, copy);
  assert.ok(!('metadata' in post));
  const original = await readFile(resolve(directory, 'revisions/1.json'), 'utf8');
  await brandRepository(state).importContext('a', { ...context, name: 'Updated name' });
  await repo.edit('a', post.id, 1, { ...copy, caption: 'A revised caption.' });
  const reopened = postRepository(state);
  assert.equal((await reopened.get('a', post.id)).brand.context.name, context.name);
  assert.equal((await reopened.history('a', post.id)).length, 2);
  assert.equal(await readFile(resolve(directory, 'revisions/1.json'), 'utf8'), original);
  await assert.rejects(
    readFile(resolve(state, 'usage.json')),
    (error: unknown) => error instanceof Error && 'code' in error && error.code === 'ENOENT',
  );
});

test('render, approve and export bind exact caption and verified PNG/JPEG bytes to the revision', async () => {
  const { state, post, id, copy } = await setup();
  const manifest = await renderPost(state, 'a', id, 1);
  assert.equal(manifest.revisionSha256, post.sha256);
  assert.deepEqual(manifest.input, { brand: context.name, language: copy.language, ...copy.art });
  assert.deepEqual(await renderPost(state, 'a', id, 1), manifest);
  const review = await exportPost(state, 'a', id, 1);
  assert.equal(review.requiresHumanReview, true);
  const approved = await approvePost(state, 'a', id, 1);
  assert.deepEqual(await approvePost(state, 'a', id, 1), approved);
  const output = await exportPost(state, 'a', id, 1);
  assert.equal(output.requiresHumanReview, false);
  assert.deepEqual((await readdir(output.directory)).sort(), [
    'caption.txt',
    'post.jpg',
    'post.json',
    'post.md',
    'post.png',
    'validation.json',
  ]);
  const artifact = completePostExportSchema.parse(
    JSON.parse(await readFile(output.jsonPath, 'utf8')),
  );
  assert.equal(artifact.content.status, 'APPROVED');
  assert.deepEqual(artifact.content.post, post);
  assert.deepEqual(artifact.content.approval, approved);
  assert.equal(await readFile(output.captionPath, 'utf8'), copy.caption);
  const { default: sharp } = await import('sharp');
  for (const [file, expected] of [
    [output.pngPath, manifest.files.png],
    [output.jpegPath, manifest.files.jpeg],
  ] as const) {
    const bytes = await readFile(file);
    assert.equal(sha256(bytes), expected.sha256);
    assert.equal(bytes.length, expected.bytes);
    const info = await sharp(bytes).metadata();
    assert.equal(info.width, 1080);
    assert.equal(info.height, 1350);
  }
  assert.ok((await readFile(output.markdownPath, 'utf8')).includes(copy.caption));
  assert.notEqual((await exportPost(state, 'a', id, 1)).directory, output.directory);
});

test('caption-only edits invalidate current art/approval while historical approved exports remain intact', async () => {
  const { state, repo, id, copy } = await setup();
  const old = await renderPost(state, 'a', id, 1);
  await approvePost(state, 'a', id, 1);
  const revised = await repo.edit('a', id, 1, {
    ...copy,
    caption: 'A different caption using the same image copy.',
  });
  const { content } = await readCompletePost(state, 'a', id);
  assert.equal(content.status, 'DRAFT');
  assert.equal(content.render, undefined);
  assert.equal(content.approval, undefined);
  await assert.rejects(approvePost(state, 'a', id, 2), code('POST_NOT_RENDERED'));
  await assert.rejects(exportPost(state, 'a', id, 2), code('POST_NOT_RENDERED'));
  await assert.rejects(renderPost(state, 'a', id, 1), code('LOCAL_CONFLICT'));
  await assert.rejects(approvePost(state, 'a', id, 1), code('LOCAL_CONFLICT'));
  const next = await renderPost(state, 'a', id, 2);
  assert.equal(next.files.png.sha256, old.files.png.sha256);
  assert.equal(next.revisionSha256, revised.sha256);
  assert.notEqual(next.revisionSha256, old.revisionSha256);
  assert.equal((await readCompletePost(state, 'a', id)).content.status, 'RENDERED');
  assert.equal((await exportPost(state, 'a', id, 2)).requiresHumanReview, true);
  assert.equal((await exportPost(state, 'a', id, 1)).requiresHumanReview, false);
});

test('post writes reject stale revisions and serialize simultaneous edits/rendering', async () => {
  const { state, repo, id, copy } = await setup();
  const attempts = await Promise.allSettled([
    repo.edit('a', id, 1, copy),
    repo.edit('a', id, 1, { ...copy, caption: 'Competing edit.' }),
  ]);
  assert.equal(attempts.filter((attempt) => attempt.status === 'fulfilled').length, 1);
  for (const attempt of attempts)
    if (attempt.status === 'rejected') {
      assert.ok(attempt.reason instanceof OperationError);
      assert.ok(['LOCAL_LOCKED', 'LOCAL_CONFLICT'].includes(attempt.reason.code));
    }
  await assert.rejects(repo.edit('a', id, 1, copy), code('LOCAL_CONFLICT'));
  const raced = await Promise.allSettled([
    renderPost(state, 'a', id, 2),
    repo.edit('a', id, 2, copy),
  ]);
  assert.ok(raced.some((attempt) => attempt.status === 'fulfilled'));
  for (const attempt of raced)
    if (attempt.status === 'rejected') {
      assert.ok(attempt.reason instanceof OperationError);
      assert.ok(['LOCAL_LOCKED', 'LOCAL_CONFLICT'].includes(attempt.reason.code));
    }
  const { content } = await readCompletePost(state, 'a', id);
  assert.notEqual(content.status, 'APPROVED');
  if (content.post.revision === 3) assert.equal(content.render, undefined);
});

test('media, manifest and approval corruption prevent successful approved export', async () => {
  const { state, id, directory } = await setup();
  await renderPost(state, 'a', id, 1);
  await approvePost(state, 'a', id, 1);
  const image = resolve(directory, 'renders/1/post.png');
  const manifestPath = resolve(directory, 'renders/1/manifest.json');
  const approvalPath = resolve(directory, 'approvals/1.json');
  const bytes = await readFile(image),
    manifest = await readFile(manifestPath, 'utf8'),
    approval = await readFile(approvalPath, 'utf8');
  await writeFile(image, 'corrupt pixels');
  await assert.rejects(exportPost(state, 'a', id, 1), code('LOCAL_DATA_INVALID'));
  await writeFile(image, bytes);
  const substituted = Buffer.from('substituted bytes and a rewritten manifest');
  await writeFile(image, substituted);
  const forged = JSON.parse(manifest);
  forged.files.png = { bytes: substituted.length, sha256: sha256(substituted) };
  await writeFile(manifestPath, JSON.stringify(forged));
  await assert.rejects(exportPost(state, 'a', id, 1), code('LOCAL_DATA_INVALID'));
  await writeFile(image, bytes);
  await writeFile(manifestPath, manifest);
  await writeFile(manifestPath, JSON.stringify({ ...JSON.parse(manifest), revision: 2 }));
  await assert.rejects(exportPost(state, 'a', id, 1), code('LOCAL_DATA_INVALID'));
  await writeFile(manifestPath, manifest);
  await writeFile(
    approvalPath,
    JSON.stringify({ ...JSON.parse(approval), renderSha256: '0'.repeat(64) }),
  );
  await assert.rejects(exportPost(state, 'a', id, 1), code('LOCAL_DATA_INVALID'));
  await writeFile(approvalPath, approval);
  await unlink(image);
  await assert.rejects(exportPost(state, 'a', id, 1), code('LOCAL_DATA_INVALID'));
});

test('brand scope, revision-chain corruption and interrupted writes are explicit', async () => {
  const { state, repo, id, copy, directory } = await setup();
  await assert.rejects(repo.get('b', id), code('POST_NOT_FOUND'));
  await assert.rejects(renderPost(state, 'b', id, 1), code('POST_NOT_FOUND'));
  await assert.rejects(approvePost(state, 'b', id, 1), code('POST_NOT_FOUND'));
  await assert.rejects(exportPost(state, 'b', id, 1), code('POST_NOT_FOUND'));
  await assert.rejects(repo.get('a', '../../outside'));
  await assert.rejects(repo.get('a', id, 0));
  await assert.rejects(repo.get('a', id, 2), code('REVISION_NOT_FOUND'));
  await writeFile(resolve(directory, 'revisions/unfinished.json.tmp-test'), '{');
  assert.equal((await repo.get('a', id)).revision, 1);
  await repo.edit('a', id, 1, copy);
  const revisionPath = resolve(directory, 'revisions/2.json');
  const saved = await readFile(revisionPath, 'utf8');
  await writeFile(
    revisionPath,
    JSON.stringify({
      ...JSON.parse(saved),
      copy: { ...copy, caption: 'Changed outside the workflow.' },
    }),
  );
  await assert.rejects(repo.get('a', id), code('LOCAL_DATA_INVALID'));
  await writeFile(revisionPath, saved);
  await mkdir(resolve(directory, 'renders/2'), { recursive: true });
  await assert.rejects(readCompletePost(state, 'a', id), code('LOCAL_DATA_INVALID'));
});

test('invalid copy/overflow is rejected without truncation, inherited art or usage changes', async () => {
  const { state, repo, id, copy } = await setup();
  await assert.rejects(repo.create('a', { ...copy, caption: 'x'.repeat(2001) }));
  await assert.rejects(repo.create('a', { ...copy, language: 'unknown' }));
  await assert.rejects(
    repo.create('a', { ...copy, art: { ...copy.art, headline: 'x'.repeat(101) } }),
  );
  await assert.rejects(approvePost(state, 'a', id, 1), code('POST_NOT_RENDERED'));
  await repo.edit('a', id, 1, { ...copy, art: { ...copy.art, headline: 'A\n'.repeat(40).trim() } });
  await assert.rejects(renderPost(state, 'a', id, 2), code('RENDER_FAILED'));
  assert.equal((await readCompletePost(state, 'a', id)).content.status, 'DRAFT');
  await repo.edit('a', id, 2, copy);
  await renderPost(state, 'a', id, 3);
  assert.equal((await readCompletePost(state, 'a', id)).content.status, 'RENDERED');
  await assert.rejects(
    readFile(resolve(state, 'usage.json')),
    (error: unknown) => error instanceof Error && 'code' in error && error.code === 'ENOENT',
  );
});

test('CLI composition handles EN/pt-BR manual posts and explicit revision selectors', async () => {
  const { state } = await setup();
  const projectRoot = resolve(state, 'command-input');
  await mkdir(projectRoot);
  await writeFile(
    resolve(projectRoot, 'post.json'),
    JSON.stringify(await fixture('instagram-post-pt-br.json')),
  );
  const handlers = postCommands({ stateDir: state, projectRoot });
  const run = async (args: string[]): Promise<unknown> => {
    const { command, options } = parseArguments(args);
    assert.ok(command in handlers);
    return handlers[command as keyof typeof handlers](options);
  };
  const post = (await run(['posts:create', '--brand', 'a', '--file', 'post.json'])) as {
    id: string;
  };
  const selection = ['--brand', 'a', '--id', post.id];
  await run(['posts:render', ...selection, '--revision', '1']);
  await run(['posts:approve', ...selection, '--revision', '1']);
  const view = (await run(['posts:show', ...selection])) as {
    status: string;
    post: { copy: { language: string } };
  };
  assert.equal(view.status, 'APPROVED');
  assert.equal(view.post.copy.language, 'pt-BR');
  const output = (await run([
    'posts:export',
    ...selection,
    '--revision',
    '1',
    '--output',
    'exports',
  ])) as { jsonPath: string };
  assert.equal(JSON.parse(await readFile(output.jsonPath, 'utf8')).requiresHumanReview, false);
  assert.equal(((await run(['posts:history', ...selection])) as unknown[]).length, 1);
  assert.ok(((await run(['posts:list', '--brand', 'a'])) as unknown[]).length >= 1);
  await assert.rejects(
    run(['posts:render', ...selection, '--revision', '1e0']),
    code('INVALID_INPUT'),
  );
});
