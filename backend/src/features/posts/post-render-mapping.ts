import { postRenderSchema, type PostRevision, type PostRender } from '@postflow/contracts/posts';
import type { renderCard } from '../art/render-card.ts';
import { sha256 } from './post-rules.ts';

export function buildPostRender(
  post: PostRevision,
  card: Awaited<ReturnType<typeof renderCard>>,
  observation: { renderedAt: string; elapsedMs: number; runtime: string },
): PostRender {
  return postRenderSchema.parse({
    schemaVersion: 1,
    postId: post.id,
    brandId: post.brand.id,
    revision: post.revision,
    revisionSha256: post.sha256,
    templateVersion: card.templateVersion,
    input: card.input,
    ...card.dimensions,
    ...observation,
    sharpVersions: card.sharpVersions,
    font: 'Arial (host-installed)',
    officialBrandArtwork: false,
    files: {
      png: { bytes: card.png.length, sha256: sha256(card.png) },
      jpeg: { bytes: card.jpeg.length, sha256: sha256(card.jpeg) },
    },
  });
}
