import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { revisionNumberSchema } from '@postflow/contracts/drafts';
import { readCompletePost } from './read-post.ts';
import { postExport, postMarkdown } from './post-export-mapping.ts';
import { writeBundle } from '../../infrastructure/files/write-bundle.ts';
import { validatePostSnapshot, requireEditorialPass } from './validate-post.ts';
import { OperationError } from '../../lib/operation-error.ts';

export async function exportPost(
  stateDir: string,
  brandId: string,
  id: string,
  revision: number,
  outputDir = resolve(stateDir, 'exports'),
) {
  revisionNumberSchema.parse(revision);
  const { content, media } = await readCompletePost(stateDir, brandId, id, revision);
  if (!media)
    throw new OperationError(
      'POST_NOT_RENDERED',
      'Render this revision before exporting a complete post.',
    );
  const validation = await validatePostSnapshot(content, media);
  requireEditorialPass(validation);
  const exportId = randomUUID();
  const artifact = postExport(content, exportId, new Date().toISOString());
  const directory = await writeBundle(resolve(outputDir), `${id}-r${revision}-${exportId}`, {
    'post.json': JSON.stringify(artifact, null, 2),
    'validation.json': JSON.stringify(validation, null, 2),
    'post.md': postMarkdown(content),
    'caption.txt': content.post.copy.caption,
    'post.png': media.png,
    'post.jpg': media.jpeg,
  });
  return {
    exportId,
    id,
    revision,
    status: content.status,
    requiresHumanReview: artifact.requiresHumanReview,
    directory,
    jsonPath: resolve(directory, 'post.json'),
    markdownPath: resolve(directory, 'post.md'),
    captionPath: resolve(directory, 'caption.txt'),
    pngPath: resolve(directory, 'post.png'),
    jpegPath: resolve(directory, 'post.jpg'),
  };
}
