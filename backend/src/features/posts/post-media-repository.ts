import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { postRenderSchema, postApprovalSchema, type PostRevision } from '@postflow/contracts/posts';
import { readJson } from '../../infrastructure/files/json-file.ts';
import { readDirectory } from '../../infrastructure/files/directory.ts';
import { OperationError } from '../../lib/operation-error.ts';
import { postDirectory } from './post-files.ts';
import { sha256, validateRender } from './post-rules.ts';

export async function readPostMedia(stateDir: string, post: PostRevision) {
  const root = postDirectory(stateDir, post.brand.id, post.id);
  const directory = resolve(root, 'renders', String(post.revision));
  const present = (await readDirectory(resolve(root, 'renders'))).find(
    (entry) => entry.name === String(post.revision),
  );
  if (!present) return undefined;
  if (!present.isDirectory())
    throw new OperationError('LOCAL_DATA_INVALID', 'Render bundle is not a directory.');
  const manifest = await readJson(resolve(directory, 'manifest.json'), postRenderSchema);
  if (!manifest) {
    throw new OperationError('LOCAL_DATA_INVALID', 'Committed render is incomplete.');
  }
  validateRender(post, manifest);
  let png: Buffer, jpeg: Buffer;
  try {
    [png, jpeg] = await Promise.all([
      readFile(resolve(directory, 'post.png')),
      readFile(resolve(directory, 'post.jpg')),
    ]);
  } catch {
    throw new OperationError('LOCAL_DATA_INVALID', 'Rendered media file is missing or unreadable.');
  }
  for (const [data, expected] of [
    [png, manifest.files.png],
    [jpeg, manifest.files.jpeg],
  ] as const)
    if (data.length !== expected.bytes || sha256(data) !== expected.sha256)
      throw new OperationError('LOCAL_DATA_INVALID', 'Rendered media checksum mismatch.');
  return { manifest, png, jpeg };
}

export async function readPostApproval(stateDir: string, post: PostRevision) {
  return readJson(
    resolve(postDirectory(stateDir, post.brand.id, post.id), 'approvals', `${post.revision}.json`),
    postApprovalSchema,
  );
}
