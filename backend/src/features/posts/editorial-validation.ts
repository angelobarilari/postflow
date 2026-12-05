import type { PostRevision } from '@postflow/contracts/posts';
import type { EditorialValidation } from '@postflow/contracts/editorial';
import { INSTAGRAM_POLICY } from '../../config/channel-policy.ts';
import { normalizedText } from '../../lib/content-fingerprint.ts';

type Issue = EditorialValidation['issues'][number];

export function validatePostText(post: PostRevision): Issue[] {
  const issues: Issue[] = [
    {
      code: 'HUMAN_FACT_REVIEW',
      severity: 'WARNING',
      message:
        'Verify language, factual accuracy, supplied claims and visual identity before approval; automated checks cannot establish truth.',
    },
  ];
  const text = [post.copy.caption, ...Object.values(post.copy.art)].join('\n');
  if (
    post.copy.caption.length > INSTAGRAM_POLICY.caption ||
    (post.copy.caption.match(/#[\p{L}\p{N}_]+/gu)?.length ?? 0) > INSTAGRAM_POLICY.hashtags ||
    (post.copy.caption.match(/@[\p{L}\p{N}_.]+/gu)?.length ?? 0) > INSTAGRAM_POLICY.mentions
  )
    issues.push({
      code: 'CHANNEL_TEXT_LIMIT',
      severity: 'ERROR',
      message: 'Caption, hashtag or mention count exceeds the static channel policy.',
    });
  issues.push(...validateLinks(text, post.editorial?.allowedUrls ?? []));
  const confirmed = new Set(post.brand.context.confirmedProductClaims.map(normalizedText));
  for (const claim of post.generation?.claims ?? [])
    if (!confirmed.has(normalizedText(claim)))
      issues.push({
        code: 'UNCONFIRMED_CLAIM',
        severity: 'ERROR',
        message:
          'A provider-declared product claim has no exact confirmed source in the brand snapshot.',
      });
  if (/(?:\d+\s*%|R\$|\$\s*\d|guarantee|garant)/iu.test(text))
    issues.push({
      code: 'PROMISE_OR_NUMBER_REVIEW',
      severity: 'WARNING',
      message: 'Review numeric/monetary statements and possible guarantees manually.',
    });
  if (
    /\b(?:guaranteed|fewer missed payments|without (?:surprise )?overdrafts|zero risk|resultado garantido|sem risco)\b/iu.test(
      text,
    )
  )
    issues.push({
      code: 'OUTCOME_PROMISE',
      severity: 'ERROR',
      message:
        'Copy contains a disallowed guarantee or financial-outcome promise; revise it before approval/export.',
    });
  for (const warning of post.generation?.warnings ?? [])
    issues.push({ code: 'PROVIDER_WARNING', severity: 'WARNING', message: warning });
  return issues;
}

export function validateLinks(text: string, allowedUrls: string[]): Issue[] {
  const issues: Issue[] = [];
  const allowed = new Set(allowedUrls.map((url) => new URL(url).href));
  for (const match of text.matchAll(/(?:https?:\/\/|www\.)[^\s<>"']+/giu)) {
    const raw = match[0].replace(/[),.!?;]+$/u, '');
    let approved = false;
    try {
      const url = new URL(raw);
      approved =
        url.protocol === 'https:' && !url.username && !url.password && allowed.has(url.href);
    } catch {
      /* Not an allowed absolute URL. */
    }
    if (!approved)
      issues.push({
        code: 'LINK_NOT_ALLOWED',
        severity: 'ERROR',
        message: 'Copy contains a URL outside the recorded HTTPS allowlist.',
      });
  }
  if (/\b(?:javascript|data|file|ftp):/iu.test(text))
    issues.push({
      code: 'LINK_SCHEME',
      severity: 'ERROR',
      message: 'Copy contains an unsupported URL scheme.',
    });
  return issues;
}
