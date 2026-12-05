import { completePostExportSchema, type CompletePost } from '@postflow/contracts/posts';

export function postExport(content: CompletePost, exportId: string, exportedAt: string) {
  return completePostExportSchema.parse({
    schemaVersion: 1,
    exportId,
    exportedAt,
    requiresHumanReview: content.status !== 'APPROVED',
    content,
  });
}

export function postMarkdown(content: CompletePost): string {
  const { post, render, approval, status } = content;
  return [
    `# ${post.brand.context.name} — Instagram revision ${post.revision}`,
    '',
    `Status: ${status}. ${approval ? 'Approved locally for this rendered revision.' : 'Human review required.'}`,
    '',
    post.copy.caption,
    '',
    '![Post art](post.png)',
    '',
    `Post: ${post.id}; brand: ${post.brand.id}, version ${post.brand.version}.`,
    `Source: ${post.source}; language: ${post.copy.language}; revision SHA-256: ${post.sha256}.`,
    `Template: ${render?.templateVersion}; provisional test artwork, not official brand identity.`,
    ...(approval
      ? [`Approval: ${approval.approvedAt}; render SHA-256: ${approval.renderSha256}.`]
      : []),
    '',
    'Local export only; nothing published.',
    '',
  ].join('\n');
}
