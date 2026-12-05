import type { EditorialValidation } from '@postflow/contracts/editorial';
import { randomUUID } from 'node:crypto';
import { resolve, relative } from 'node:path';
import { readFile } from 'node:fs/promises';
import { editorialSampleSchema } from './schemas/editorial-sample.ts';
import { brandRepository } from '../brands/brand-repository.ts';
import { postRepository } from './post-repository.ts';
import { renderPost } from './render-post.ts';
import { validatePost } from './validate-post.ts';
import { exportPost } from './export-post.ts';
import { writeBundle } from '../../infrastructure/files/write-bundle.ts';
import { contactSheet } from '../../infrastructure/raster/contact-sheet.ts';

type SampleEntry = {
  number: number;
  postId: string;
  language: string;
  headline: string;
  validation: EditorialValidation;
  export: Awaited<ReturnType<typeof exportPost>>;
  renderAndExportMs: number;
  humanReviewMinutes: null;
  humanReviewStatus: 'PENDING';
};

/** Manual educational proposals only: isolated state, zero provider calls, no approvals. */
export async function createEditorialSample(stateRoot: string, raw: unknown) {
  const input = editorialSampleSchema.parse(raw);
  const directory = resolve(stateRoot, 'editorial-samples', randomUUID());
  const brand = await brandRepository(directory).importContext('spendwise', input.brand);
  const entries: SampleEntry[] = [];
  for (const [index, copy] of input.posts.entries()) {
    const started = performance.now();
    const post = await postRepository(directory).create(brand.id, copy);
    await renderPost(directory, brand.id, post.id, 1);
    const validation = await validatePost(directory, brand.id, post.id, 1);
    const exported = await exportPost(directory, brand.id, post.id, 1);
    entries.push({
      number: index + 1,
      postId: post.id,
      language: copy.language,
      headline: copy.art.headline,
      validation,
      export: exported,
      renderAndExportMs: Math.round(performance.now() - started),
      humanReviewMinutes: null,
      humanReviewStatus: 'PENDING' as const,
    });
  }
  const report = {
    createdAt: new Date().toISOString(),
    kind: 'MANUAL_EDUCATIONAL_PROPOSALS',
    brand,
    officialBrandIdentityConfirmed: false,
    providerRequests: 0,
    providerTokens: 0,
    humanReviewStatus: 'PENDING',
    entries,
  };
  const sheet = await contactSheet(
    await Promise.all(entries.map((entry) => readFile(entry.export.pngPath))),
  );
  const reviewRoot = resolve(directory, 'review');
  await writeBundle(directory, 'review', {
    'report.json': JSON.stringify(report, null, 2),
    'index.md': sampleMarkdown(entries, reviewRoot),
    'contact-sheet.jpg': sheet,
  });
  return {
    directory,
    indexPath: resolve(reviewRoot, 'index.md'),
    reportPath: resolve(reviewRoot, 'report.json'),
    previewPath: resolve(reviewRoot, 'contact-sheet.jpg'),
  };
}

function sampleMarkdown(entries: SampleEntry[], reviewRoot: string): string {
  const rows = entries.map((entry) => {
    const image = relative(reviewRoot, entry.export.pngPath).replaceAll('\\', '/');
    const bundle = relative(reviewRoot, entry.export.jsonPath).replaceAll('\\', '/');
    return `| ${entry.number} | ${entry.language} | ${entry.headline.replaceAll('|', '\\|')} | [PNG](${image}) / [JSON](${bundle}) | ${entry.renderAndExportMs} | PENDING |`;
  });
  const markdown = [
    '# Editorial sample: 10 manual educational proposals',
    '',
    'Not an AI generation benchmark, factual approval or official Spendwise artwork. No provider called; every export still requires human review.',
    '',
    '![Contact sheet](contact-sheet.jpg)',
    '',
    '| # | Language | Headline | Files | Automated render/export ms | Human review |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
    'Review language, educational meaning, factual claims, legibility, identity/assets and copy alignment. Record actual human review time and decisions separately; none was invented by this script.',
    '',
  ].join('\n');
  return markdown;
}
