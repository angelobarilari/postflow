import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { GenerationInput, GeneratedPosts } from '@postflow/contracts/generation';

export async function exportDrafts(
  outputDir: string,
  input: GenerationInput,
  result: GeneratedPosts & { metadata: Record<string, unknown> },
) {
  await mkdir(outputDir, { recursive: true });
  const stem = `${Date.now()}-${input.tone}-${randomUUID()}`;
  const jsonPath = resolve(outputDir, `${stem}.json`);
  const markdownPath = resolve(outputDir, `${stem}.md`);
  await writeFile(jsonPath, JSON.stringify(result, null, 2));
  await writeFile(markdownPath, draftMarkdown(input, result));
  return { jsonPath, markdownPath };
}

function draftMarkdown(input: GenerationInput, result: GeneratedPosts): string {
  return `# ${input.brand.name} — ${input.tone}\n\nHuman review required. Language: ${input.language}.\n\n${result.posts.map((post, i) => `## Suggestion ${i + 1}\n\n${post.body}\n\nClaims (self-reported): ${JSON.stringify(post.claims)}\n\nWarnings: ${JSON.stringify(post.warnings)}`).join('\n\n')}\n`;
}
