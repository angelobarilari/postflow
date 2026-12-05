import {
  editorialConfigSchema,
  editorialOptionsSchema,
  editorialSelectionSchema,
  type EditorialConfig,
  type EditorialOptions,
} from '@postflow/contracts/editorial';
import type { PostRevision } from '@postflow/contracts/posts';
import { normalizedText } from '../../lib/content-fingerprint.ts';
import { sha256 } from './post-rules.ts';
import { OperationError } from '../../lib/operation-error.ts';

export function selectEditorialTopic(
  raw: EditorialConfig,
  history: PostRevision[],
  options: EditorialOptions,
) {
  const config = editorialConfigSchema.parse(raw);
  const settings = editorialOptionsSchema.parse(options);
  const used = new Set(
    history.flatMap((post) => (post.editorial ? [normalizedText(post.editorial.topic)] : [])),
  );
  const candidates = config.pillars
    .map((pillar, index) => ({
      pillar,
      index,
      count: history.filter((post) => post.editorial?.pillarId === pillar.id).length,
      topic: pillar.topics.find((topic) => !used.has(normalizedText(topic))),
    }))
    .filter((candidate) => candidate.topic !== undefined)
    .sort((a, b) => a.count - b.count || a.index - b.index);
  const chosen = candidates[0];
  if (!chosen)
    throw new OperationError(
      'PLAN_EXHAUSTED',
      'No unused topic remains; add topics to the editorial configuration.',
    );
  return editorialSelectionSchema.parse({
    configSha256: sha256(JSON.stringify(config)),
    pillarId: chosen.pillar.id,
    topic: chosen.topic,
    ...settings,
    allowedUrls: config.allowedUrls,
  });
}
