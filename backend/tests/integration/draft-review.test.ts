import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { draftExportSchema } from '@postflow/contracts/drafts';
import { brandRepository } from '../../src/features/brands/brand-repository.ts';
import { draftReviewRepository } from '../../src/features/contents/draft-review-repository.ts';
import { generateDrafts } from '../../src/features/contents/generate-drafts.ts';
import { generationCheckpoint } from '../../src/features/contents/generation-checkpoint.ts';
import { exportDraft } from '../../src/features/contents/draft-export.ts';
import { draftCommands } from '../../src/features/contents/draft-commands.ts';
import { parseArguments } from '../../src/config/cli-arguments.ts';
import { OperationError, type OperationCode } from '../../src/lib/operation-error.ts';
import { stateDirectory, context, syntheticProvider } from '../support/local-fixtures.ts';

const editedPost = {
  body: 'A human-edited planning reminder.',
  claims: [],
  warnings: ['Review the wording.'],
};
const code = (expected: OperationCode) => (error: unknown) =>
  error instanceof OperationError && error.code === expected;

async function setup() {
  const state = stateDirectory();
  await brandRepository(state).importContext('a', context);
  await brandRepository(state).importContext('b', { ...context, name: 'Another brand' });
  let calls = 0;
  const record = await generateDrafts(state, 'a', { topic: 'Plan commitments' }, async (input) => {
    calls++;
    return syntheticProvider(input);
  });
  const id = record.drafts[0]!.id;
  return {
    state,
    record,
    id,
    repository: draftReviewRepository(state),
    calls: () => calls,
    directory: resolve(state, 'library/brands/a/drafts', id),
  };
}

test('editing retains immutable generations, history, brand snapshots and usage after restart', async () => {
  const { state, record, id, repository, calls } = await setup();
  const generationPath = resolve(state, 'library/brands/a/generations', `${record.id}.json`);
  const originalBytes = await readFile(generationPath, 'utf8');
  const usageBytes = await readFile(resolve(state, 'usage.json'), 'utf8');
  await repository.approve('a', id, 1);
  const edited = await repository.edit('a', id, { ...editedPost, expectedRevision: 1 });
  assert.equal(edited.revision, 2);
  assert.equal(edited.status, 'DRAFT');
  assert.equal(edited.approval, undefined);
  await brandRepository(state).importContext('a', { ...context, name: 'New brand context' });
  const reopened = draftReviewRepository(state);
  await generationCheckpoint(state).recover('a', record.id);
  assert.deepEqual(await reopened.get('a', id), edited);
  assert.equal((await reopened.get('a', id)).brand.context.name, context.name);
  assert.equal((await reopened.get('a', id)).metadata.promptVersion, record.metadata.promptVersion);
  const history = await reopened.history('a', id);
  assert.deepEqual(
    history.map(({ revision, status }) => [revision, status]),
    [
      [1, 'APPROVED'],
      [2, 'DRAFT'],
    ],
  );
  assert.equal(history[0]!.body, record.drafts[0]!.body);
  assert.equal(history[1]!.body, editedPost.body);
  const summary = (await reopened.list('a')).find((draft) => draft.id === id)!;
  assert.equal(summary.revision, 2);
  assert.equal(summary.preview, editedPost.body);
  assert.equal(await readFile(generationPath, 'utf8'), originalBytes);
  assert.equal(await readFile(resolve(state, 'usage.json'), 'utf8'), usageBytes);
  assert.equal(calls(), 1);
});

test('stale edits/approvals and simultaneous edits cannot overwrite a committed revision', async () => {
  const { id, repository, directory } = await setup();
  const attempts = await Promise.allSettled([
    repository.edit('a', id, { ...editedPost, expectedRevision: 1 }),
    repository.edit('a', id, { ...editedPost, body: 'Competing text.', expectedRevision: 1 }),
  ]);
  assert.equal(attempts.filter((attempt) => attempt.status === 'fulfilled').length, 1);
  const failed = attempts.find((attempt) => attempt.status === 'rejected') as PromiseRejectedResult;
  assert.ok(failed.reason instanceof OperationError);
  assert.ok(['LOCAL_LOCKED', 'LOCAL_CONFLICT'].includes(failed.reason.code));
  await assert.rejects(
    repository.edit('a', id, { ...editedPost, expectedRevision: 1 }),
    code('LOCAL_CONFLICT'),
  );
  await assert.rejects(repository.approve('a', id, 1), code('LOCAL_CONFLICT'));
  assert.deepEqual(await readdir(resolve(directory, 'revisions')), ['2.json']);
  assert.equal((await repository.history('a', id)).length, 2);
});

test('an edit racing with approval cannot transfer approval to the new revision', async () => {
  const { id, repository } = await setup();
  const attempts = await Promise.allSettled([
    repository.approve('a', id, 1),
    repository.edit('a', id, { ...editedPost, expectedRevision: 1 }),
  ]);
  assert.ok(attempts.some((attempt) => attempt.status === 'fulfilled'));
  for (const attempt of attempts) {
    if (attempt.status !== 'rejected') continue;
    assert.ok(attempt.reason instanceof OperationError);
    assert.ok(['LOCAL_LOCKED', 'LOCAL_CONFLICT'].includes(attempt.reason.code));
  }
  const latest = await repository.get('a', id);
  if (latest.revision === 2) {
    assert.equal(latest.status, 'DRAFT');
    assert.equal(latest.approval, undefined);
  } else {
    assert.equal(latest.revision, 1);
    assert.equal(latest.status, 'APPROVED');
    assert.equal(latest.approval!.revision, 1);
  }
});

test('approval is idempotent and bound to one revision; exports select exact reviewed content', async () => {
  const { state, id, repository } = await setup();
  await repository.edit('a', id, { ...editedPost, expectedRevision: 1 });
  const approved = await repository.approve('a', id, 2);
  assert.deepEqual(await repository.approve('a', id, 2), approved);
  await repository.edit('a', id, {
    ...editedPost,
    body: 'A later unapproved edit.',
    expectedRevision: 2,
  });
  const latest = await repository.get('a', id);
  assert.equal(latest.status, 'DRAFT');
  assert.equal(latest.approval, undefined);
  const reviewedExport = await exportDraft(state, 'a', id, 2);
  const artifact = draftExportSchema.parse(
    JSON.parse(await readFile(reviewedExport.jsonPath, 'utf8')),
  );
  assert.deepEqual(artifact.draft, approved);
  assert.equal(artifact.requiresHumanReview, false);
  const markdown = await readFile(reviewedExport.markdownPath, 'utf8');
  assert.ok(markdown.includes(editedPost.body));
  assert.ok(markdown.includes(approved.approval!.sha256));
  assert.ok(!markdown.includes(latest.body));
  const pendingExport = await exportDraft(state, 'a', id, 3);
  assert.equal(pendingExport.requiresHumanReview, true);
  assert.equal(JSON.parse(await readFile(pendingExport.jsonPath, 'utf8')).draft.status, 'DRAFT');
  const repeated = await exportDraft(state, 'a', id, 2);
  assert.notEqual(repeated.directory, reviewedExport.directory);
  assert.deepEqual((await readdir(reviewedExport.directory)).sort(), [
    'draft.json',
    'draft.md',
    'validation.json',
  ]);
});

test('review operations enforce brand scope, revision numbers and full post validation', async () => {
  const { state, id, repository, directory } = await setup();
  for (const operation of [
    () => repository.get('b', id),
    () => repository.history('b', id),
    () => repository.edit('b', id, { ...editedPost, expectedRevision: 1 }),
    () => repository.approve('b', id, 1),
    () => exportDraft(state, 'b', id, 1),
  ])
    await assert.rejects(operation(), code('DRAFT_NOT_FOUND'));
  await assert.rejects(repository.get('a', '../../outside'));
  await assert.rejects(repository.get('a', id, 0));
  await assert.rejects(repository.get('a', id, 2), code('REVISION_NOT_FOUND'));
  await assert.rejects(repository.approve('a', id, Number.MAX_SAFE_INTEGER + 1));
  await assert.rejects(repository.edit('a', id, { body: '', expectedRevision: 1 }));
  await assert.rejects(
    repository.edit('a', id, { ...editedPost, body: 'x'.repeat(451), expectedRevision: 1 }),
  );
  await assert.rejects(
    readdir(directory),
    (error: unknown) => error instanceof Error && 'code' in error && error.code === 'ENOENT',
  );
});

test('corrupt/misbound revisions, missing history and interrupted staging fail safely', async () => {
  const { id, repository, directory } = await setup();
  await repository.edit('a', id, { ...editedPost, expectedRevision: 1 });
  const path = resolve(directory, 'revisions/2.json');
  const saved = await readFile(path, 'utf8');
  await writeFile(resolve(directory, 'revisions/unfinished.json.tmp-test'), '{');
  assert.equal((await repository.get('a', id)).revision, 2);
  for (const corruption of [
    '{',
    JSON.stringify({ ...JSON.parse(saved), body: 'Changed outside the workflow.' }),
    JSON.stringify({ ...JSON.parse(saved), id: randomUUID() }),
    JSON.stringify({ ...JSON.parse(saved), brandId: 'b' }),
  ]) {
    await writeFile(path, corruption);
    await assert.rejects(repository.get('a', id), code('LOCAL_DATA_INVALID'));
  }
  await writeFile(path, saved);
  await repository.edit('a', id, { ...editedPost, expectedRevision: 2 });
  await unlink(path);
  await assert.rejects(repository.history('a', id), code('LOCAL_DATA_INVALID'));
});

test('misbound approvals are rejected and failed exports do not mutate review or usage state', async () => {
  const { state, id, repository, directory } = await setup();
  const approved = await repository.approve('a', id, 1);
  const approvalPath = resolve(directory, 'approvals/1.json');
  const saved = await readFile(approvalPath, 'utf8');
  await writeFile(approvalPath, JSON.stringify({ ...JSON.parse(saved), sha256: '0'.repeat(64) }));
  await assert.rejects(exportDraft(state, 'a', id, 1), code('LOCAL_DATA_INVALID'));
  await writeFile(approvalPath, saved);
  const usage = await readFile(resolve(state, 'usage.json'), 'utf8');
  const blocked = resolve(state, 'blocked-export-directory');
  await writeFile(blocked, 'not a directory');
  await assert.rejects(exportDraft(state, 'a', id, 1, blocked));
  assert.deepEqual(await repository.get('a', id), approved);
  assert.equal(await readFile(resolve(state, 'usage.json'), 'utf8'), usage);
});

test('CLI parsing/composition supports edit, selected show, approval, history and export without credentials', async () => {
  const { state, id } = await setup();
  const projectRoot = resolve(state, 'command-input');
  await mkdir(projectRoot);
  await writeFile(resolve(projectRoot, 'edit.json'), JSON.stringify(editedPost));
  const handlers = draftCommands({ stateDir: state, projectRoot });
  const run = (args: string[]) => {
    const { command, options } = parseArguments(args);
    assert.ok(command in handlers);
    return handlers[command as keyof typeof handlers](options);
  };
  const selection = ['--brand', 'a', '--id', id];
  const edited = (await run([
    'drafts:edit',
    ...selection,
    '--expected-revision',
    '1',
    '--file',
    'edit.json',
  ])) as { revision: number };
  assert.equal(edited.revision, 2);
  const original = (await run(['drafts:show', ...selection, '--revision', '1'])) as {
    revision: number;
  };
  assert.equal(original.revision, 1);
  await run(['drafts:approve', ...selection, '--revision', '2']);
  assert.equal(((await run(['drafts:history', ...selection])) as unknown[]).length, 2);
  const exported = (await run([
    'drafts:export',
    ...selection,
    '--revision',
    '2',
    '--output',
    'exports',
  ])) as { jsonPath: string };
  assert.equal(JSON.parse(await readFile(exported.jsonPath, 'utf8')).draft.status, 'APPROVED');
  for (const number of ['0', '-1', '1.0', '1e0', '9007199254740992']) {
    await assert.rejects(
      Promise.resolve().then(async () =>
        run(['drafts:approve', ...selection, '--revision', number]),
      ),
      code('INVALID_INPUT'),
    );
  }
});
