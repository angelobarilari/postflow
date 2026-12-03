import { artInputSchema, type ArtInput } from '@postflow/contracts/art';
import { renderText } from '../../infrastructure/raster/render-text.ts';
import { background, canvas, textBoxes, TEMPLATE_VERSION } from './templates/editorial-card.ts';

export async function renderCard(raw: ArtInput) {
  const input = artInputSchema.parse(raw);
  const { default: sharp } = await import('sharp');
  const copy = { ...input, disclaimer: 'PostFlow test concept · Not official brand artwork' };
  const layers = await Promise.all(
    Object.entries(textBoxes).map(([name, box]) =>
      renderText(copy[name as keyof typeof textBoxes], box),
    ),
  );
  const raster = await sharp(background).composite(layers).png().toBuffer();
  const jpeg = await sharp(raster)
    .flatten({ background: '#F7F8F4' })
    .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
    .toBuffer();
  return {
    png: raster,
    jpeg,
    input,
    templateVersion: TEMPLATE_VERSION,
    dimensions: canvas,
    sharpVersions: sharp.versions,
  };
}
