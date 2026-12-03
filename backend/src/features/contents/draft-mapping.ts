import type { GenerationRecord } from '@postflow/contracts/drafts';

export function draftSummaries(record: GenerationRecord) {
  return record.drafts.map((draft) => ({
    id: draft.id,
    generationId: record.id,
    brandId: record.brand.id,
    brandVersion: record.brand.version,
    revision: draft.revision,
    status: draft.status,
    language: record.input.language,
    tone: record.input.tone,
    topic: record.input.topic,
    createdAt: record.metadata.createdAt,
    preview: Array.from(draft.body).slice(0, 90).join(''),
  }));
}

export function draftDetails(
  generation: GenerationRecord,
  draft: GenerationRecord['drafts'][number],
) {
  return {
    ...draft,
    generationId: generation.id,
    brand: generation.brand,
    input: generation.input,
    metadata: generation.metadata,
  };
}
