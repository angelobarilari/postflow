import type { CompletePost } from '@postflow/contracts/posts';
import { editorialValidationSchema } from '@postflow/contracts/editorial';
import { CHANNEL_POLICY_VERSION, INSTAGRAM_POLICY } from '../../config/channel-policy.ts';
import type { readPostMedia } from './post-media-repository.ts';
import { readCompletePost } from './read-post.ts';
import { validatePostText } from './editorial-validation.ts';
import { OperationError } from '../../lib/operation-error.ts';

export async function validatePostSnapshot(
  content: CompletePost,
  media: Awaited<ReturnType<typeof readPostMedia>>,
) {
  const issues = validatePostText(content.post);
  if (!media)
    issues.push({
      code: 'MEDIA_REQUIRED',
      severity: 'ERROR',
      message: 'A complete Instagram post needs rendered media for this revision.',
    });
  else {
    const { default: sharp } = await import('sharp');
    try {
      const info = await sharp(media.jpeg).metadata();
      const aspect = (info.width ?? 0) / (info.height ?? 1);
      if (
        info.format !== 'jpeg' ||
        !info.width ||
        !info.height ||
        media.jpeg.length > INSTAGRAM_POLICY.jpegBytes ||
        info.width < INSTAGRAM_POLICY.minWidth ||
        info.width > INSTAGRAM_POLICY.maxWidth ||
        aspect < INSTAGRAM_POLICY.minAspect ||
        aspect > INSTAGRAM_POLICY.maxAspect ||
        info.width !== media.manifest.width ||
        info.height !== media.manifest.height ||
        info.space !== 'srgb'
      )
        issues.push({
          code: 'CHANNEL_IMAGE_LIMIT',
          severity: 'ERROR',
          message:
            'JPEG format, dimensions, size, color space or aspect ratio fails the static channel policy.',
        });
    } catch {
      issues.push({
        code: 'IMAGE_DECODE_FAILED',
        severity: 'ERROR',
        message: 'Rendered JPEG could not be decoded.',
      });
    }
  }
  return editorialValidationSchema.parse({
    policyVersion: CHANNEL_POLICY_VERSION,
    checkedAt: new Date().toISOString(),
    passed: !issues.some((issue) => issue.severity === 'ERROR'),
    humanFactReviewRequired: true,
    issues,
  });
}

export async function validatePost(
  stateDir: string,
  brandId: string,
  id: string,
  revision?: number,
) {
  const snapshot = await readCompletePost(stateDir, brandId, id, revision);
  return validatePostSnapshot(snapshot.content, snapshot.media);
}

export function requireEditorialPass(
  report: Awaited<ReturnType<typeof validatePostSnapshot>>,
): void {
  if (!report.passed)
    throw new OperationError(
      'EDITORIAL_BLOCKED',
      'Editorial preflight failed; inspect posts:validate for this revision.',
    );
}
