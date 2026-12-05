import type { DraftView } from '@postflow/contracts/drafts';
import type { EditorialValidation } from '@postflow/contracts/editorial';
import { CHANNEL_POLICY_VERSION, THREADS_TEXT_LIMIT } from '../../config/channel-policy.ts';
import { validateLinks } from '../posts/editorial-validation.ts';

export function validateDraft(draft: DraftView, checkedAt: string): EditorialValidation {
  const issues: EditorialValidation['issues'] = [
    {
      code: 'HUMAN_FACT_REVIEW',
      severity: 'WARNING',
      message:
        'Verify the language, factual claims and brand statements manually. Self-reports are not proof.',
    },
    ...validateLinks(draft.body, []),
  ];
  // Conservative UTF-8 bound: Meta documents emoji byte counting. This may reject
  // some non-ASCII text earlier than the remote API, never claim an exact counter.
  if (Buffer.byteLength(draft.body, 'utf8') > THREADS_TEXT_LIMIT)
    issues.push({
      code: 'THREADS_TEXT_LIMIT',
      severity: 'ERROR',
      message: 'Text exceeds the conservative 500-byte local preflight bound.',
    });
  return {
    policyVersion: CHANNEL_POLICY_VERSION,
    checkedAt,
    passed: !issues.some((issue) => issue.severity === 'ERROR'),
    humanFactReviewRequired: true,
    issues,
  };
}
