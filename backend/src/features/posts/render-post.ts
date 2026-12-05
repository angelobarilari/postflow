import { resolve } from 'node:path';
import { revisionNumberSchema } from '@postflow/contracts/drafts';
import { renderCard } from '../art/render-card.ts';
import { buildPostRender } from './post-render-mapping.ts';
import { postRepository } from './post-repository.ts';
import { postArtInput, requirePostRevision } from './post-rules.ts';
import { postDirectory } from './post-files.ts';
import { readPostMedia } from './post-media-repository.ts';
import { writeBundle } from '../../infrastructure/files/write-bundle.ts';
import { OperationError } from '../../lib/operation-error.ts';

export async function renderPost(stateDir: string, brandId: string, id: string, revision: number) {
  revisionNumberSchema.parse(revision);
  return postRepository(stateDir).withCurrent(brandId, id, async (post) => {
    requirePostRevision(post, revision);
    const existing = await readPostMedia(stateDir, post);
    if (existing) return existing.manifest;
    const started = performance.now();
    let card: Awaited<ReturnType<typeof renderCard>>;
    try {
      card = await renderCard(postArtInput(post));
    } catch {
      throw new OperationError(
        'RENDER_FAILED',
        'Could not render the art. Check copy length, text overflow, local font and Sharp runtime.',
      );
    }
    const manifest = buildPostRender(post, card, {
      renderedAt: new Date().toISOString(),
      elapsedMs: Math.round(performance.now() - started),
      runtime: process.version,
    });
    await writeBundle(resolve(postDirectory(stateDir, brandId, id), 'renders'), String(revision), {
      'manifest.json': JSON.stringify(manifest, null, 2),
      'post.png': card.png,
      'post.jpg': card.jpeg,
    });
    return manifest;
  });
}
