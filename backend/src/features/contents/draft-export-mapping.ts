import { draftExportSchema, type DraftView, type DraftExport } from '@postflow/contracts/drafts';

export function buildDraftExport(
  draft: DraftView,
  exportId: string,
  exportedAt: string,
): DraftExport {
  return draftExportSchema.parse({
    schemaVersion: 1,
    exportId,
    exportedAt,
    requiresHumanReview: draft.status !== 'APPROVED',
    draft,
  });
}

export function exportMarkdown(artifact: DraftExport): string {
  const { draft } = artifact;
  return [
    `# ${draft.brand.context.name} — revision ${draft.revision}`,
    '',
    `Status: ${draft.status}. ${artifact.requiresHumanReview ? 'Human review required.' : 'Approved locally for this revision only.'}`,
    '',
    draft.body,
    '',
    '## Provenance',
    '',
    `- Draft: ${draft.id}`,
    `- Generation: ${draft.generationId}`,
    `- Brand: ${draft.brand.id}, version ${draft.brand.version}, SHA-256 ${draft.brand.sha256}`,
    `- Language: ${draft.input.language}; tone: ${draft.input.tone}; platform: ${draft.input.platform}`,
    `- Provider: ${draft.metadata.provider}; model: ${draft.metadata.model}; prompt: ${draft.metadata.promptVersion}`,
    `- Revision created: ${draft.revisedAt}`,
    `- Exported: ${artifact.exportedAt}`,
    ...(draft.approval
      ? [`- Approval: ${draft.approval.approvedAt}; revision SHA-256 ${draft.approval.sha256}`]
      : []),
    '',
    '## Self-reported claims',
    '',
    ...draft.claims.map((claim) => `- ${claim}`),
    '',
    '## Warnings',
    '',
    ...draft.warnings.map((warning) => `- ${warning}`),
    '',
    'Local export only; nothing published. Original provider metadata is retained in draft.json.',
    '',
  ].join('\n');
}
