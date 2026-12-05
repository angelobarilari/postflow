import { createHash } from 'node:crypto';

export const normalizedText = (text: string): string =>
  text.normalize('NFKC').toLowerCase().replace(/\s+/gu, ' ').trim();
export const contentFingerprint = (text: string): string =>
  createHash('sha256').update(normalizedText(text)).digest('hex');
