import type { CompletePost } from '@postflow/contracts/posts';
import { postRepository } from './post-repository.ts';
import { readPostMedia, readPostApproval } from './post-media-repository.ts';
import { validatePostApproval } from './post-rules.ts';

/** Return the same verified bytes used by export; do not re-read after validation. */
export async function readCompletePost(
  stateDir: string,
  brandId: string,
  id: string,
  revision?: number,
) {
  const post = await postRepository(stateDir).get(brandId, id, revision);
  // Approval commits after media; read it first to keep append-only snapshots coherent.
  const approval = await readPostApproval(stateDir, post);
  const media = await readPostMedia(stateDir, post);
  if (approval) validatePostApproval(post, media?.manifest, approval);
  const content: CompletePost = {
    post,
    status: approval ? 'APPROVED' : media ? 'RENDERED' : 'DRAFT',
    ...(media ? { render: media.manifest } : {}),
    ...(approval ? { approval } : {}),
  };
  return { content, media };
}
