import { mkdir, writeFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import type { renderCard } from '@postflow/backend/art';

type RenderedCard = Awaited<ReturnType<typeof renderCard>>;
type ArtifactPaths = { pngPath: string; jpegPath: string };

export async function exportCard(directory: string, card: RenderedCard, elapsedMs: number) {
  await mkdir(directory, { recursive: true });
  const stem = `${Date.now()}-${card.input.language}-${randomUUID()}`;
  const pngPath = resolve(directory, `${stem}.png`),
    jpegPath = resolve(directory, `${stem}.jpg`);
  const metadataPath = resolve(directory, `${stem}.json`);
  await writeFile(pngPath, card.png);
  await writeFile(jpegPath, card.jpeg);
  await writeFile(
    metadataPath,
    JSON.stringify(cardMetadata(card, { pngPath, jpegPath }, elapsedMs, process.version), null, 2),
  );
  return { pngPath, jpegPath, metadataPath };
}

function cardMetadata(
  card: RenderedCard,
  paths: ArtifactPaths,
  elapsedMs: number,
  runtime: string,
) {
  return {
    input: card.input,
    templateVersion: card.templateVersion,
    ...card.dimensions,
    elapsedMs,
    runtime,
    sharpVersions: card.sharpVersions,
    font: 'Arial (host-installed)',
    requiresHumanReview: true,
    officialBrandArtwork: false,
    files: {
      png: {
        path: paths.pngPath,
        bytes: card.png.length,
        sha256: createHash('sha256').update(card.png).digest('hex'),
      },
      jpeg: {
        path: paths.jpegPath,
        bytes: card.jpeg.length,
        sha256: createHash('sha256').update(card.jpeg).digest('hex'),
      },
    },
  };
}
