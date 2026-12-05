import { resolve } from 'node:path';
import { revisionNumberSchema } from '@postflow/contracts/drafts';
import { postRepository } from './post-repository.ts';
import { postDirectory } from './post-files.ts';
import { readPostMedia, readPostApproval } from './post-media-repository.ts';
import { requirePostRevision, createPostApproval, validatePostApproval } from './post-rules.ts';
import { writeJsonAtomic } from '../../infrastructure/files/json-file.ts';
import { validatePostSnapshot, requireEditorialPass } from './validate-post.ts';
import { OperationError } from '../../lib/operation-error.ts';

export async function approvePost(stateDir: string, brandId: string, id: string, revision: number) {
  revisionNumberSchema.parse(revision);
  return postRepository(stateDir).withCurrent(brandId, id, async (post) => {
    requirePostRevision(post, revision);
    const media = await readPostMedia(stateDir, post);
    if (!media)
      throw new OperationError(
        'POST_NOT_RENDERED',
        'Render this revision before approving its caption and art.',
      );
    requireEditorialPass(
      await validatePostSnapshot({ post, status: 'RENDERED', render: media.manifest }, media),
    );
    const existing = await readPostApproval(stateDir, post);
    if (existing) {
      validatePostApproval(post, media.manifest, existing);
      return existing;
    }
    const approval = createPostApproval(post, media.manifest, new Date().toISOString());
    await writeJsonAtomic(
      resolve(postDirectory(stateDir, brandId, id), 'approvals', `${revision}.json`),
      approval,
    );
    return approval;
  });
}
