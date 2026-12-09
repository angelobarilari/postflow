import { createHash, randomUUID } from 'node:crypto';
import { basename, extname } from 'node:path';
import type {
  MediaAssetPlan,
  MediaGroupPlan,
  MediaImportPlan,
  MediaKind,
} from './schemas/media-import.ts';

export type ScannedMediaFile = {
  fileName: string;
  relativePath: string;
  sizeBytes: number;
  sha256: string;
  mediaKind: MediaKind;
  directoryName: string | null;
};

const numericCollator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

function sequenceFromFileName(fileName: string) {
  const stem = basename(fileName, extname(fileName));
  const windowsCopy = /^(?<label>.+?)\s+\((?<order>\d+)\)$/.exec(stem);
  const match =
    windowsCopy && Number(windowsCopy.groups?.order) >= 2
      ? windowsCopy
      : /^(?<label>.+?)(?:__|[-_])(?<order>\d+)$/.exec(stem);
  if (!match?.groups) return undefined;
  const label = match.groups.label;
  const order = Number(match.groups.order);
  if (!label || !Number.isSafeInteger(order) || order < 1) return undefined;
  return { label, order };
}

function createGroup(
  label: string,
  sourceKind: MediaGroupPlan['sourceKind'],
  files: Array<ScannedMediaFile & { sourceOrder?: number }>,
): MediaGroupPlan {
  const sorted = [...files].sort((a, b) => {
    if (a.sourceOrder !== undefined || b.sourceOrder !== undefined)
      return (
        (a.sourceOrder ?? Number.MAX_SAFE_INTEGER) - (b.sourceOrder ?? Number.MAX_SAFE_INTEGER)
      );
    return numericCollator.compare(a.fileName, b.fileName);
  });
  const issues: string[] = [];
  if (sorted.length > 4) issues.push('maximum_media_count_exceeded');
  if (sorted.some((file) => file.sizeBytes === 0)) issues.push('empty_media_file');
  const sourceOrders = sorted.flatMap((file) =>
    file.sourceOrder === undefined ? [] : [file.sourceOrder],
  );
  if (new Set(sourceOrders).size !== sourceOrders.length) issues.push('duplicate_filename_order');
  const assets: MediaAssetPlan[] = sorted.map((file, index) => ({
    order: index + 1,
    fileName: file.fileName,
    relativePath: file.relativePath,
    sizeBytes: file.sizeBytes,
    sha256: file.sha256,
    mediaKind: file.mediaKind,
  }));
  const identity = JSON.stringify({
    label: label.toLocaleLowerCase('en'),
    assets: assets.map(({ relativePath, sha256 }) => ({ relativePath, sha256 })),
  });
  const id = `media-${createHash('sha256').update(identity).digest('hex').slice(0, 16)}`;
  return { id, label, sourceKind, assets, issues };
}

export function createMediaImportPlan(input: {
  sourceDirectory: string;
  brandId: string | null;
  scannedFiles: ScannedMediaFile[];
  ignoredFiles: string[];
  createdAt?: string;
  id?: string;
}): MediaImportPlan {
  const directoryGroups = new Map<string, ScannedMediaFile[]>();
  const filenameGroups = new Map<string, Array<ScannedMediaFile & { sourceOrder: number }>>();
  const singleFiles: ScannedMediaFile[] = [];

  for (const file of input.scannedFiles) {
    if (file.directoryName) {
      const current = directoryGroups.get(file.directoryName) ?? [];
      current.push(file);
      directoryGroups.set(file.directoryName, current);
      continue;
    }
    const sequence = sequenceFromFileName(file.fileName);
    if (!sequence) {
      singleFiles.push(file);
      continue;
    }
    const key = sequence.label.toLocaleLowerCase('en');
    const current = filenameGroups.get(key) ?? [];
    current.push({ ...file, sourceOrder: sequence.order });
    filenameGroups.set(key, current);
  }

  const remainingSingles: ScannedMediaFile[] = [];
  for (const file of singleFiles) {
    const key = basename(file.fileName, extname(file.fileName)).toLocaleLowerCase('en');
    const sequence = filenameGroups.get(key);
    if (sequence) sequence.push({ ...file, sourceOrder: 1 });
    else remainingSingles.push(file);
  }

  const groups = [
    ...[...directoryGroups.entries()]
      .sort(([a], [b]) => numericCollator.compare(a, b))
      .map(([directoryName, files]) => createGroup(basename(directoryName), 'directory', files)),
    ...[...filenameGroups.entries()]
      .sort(([a], [b]) => numericCollator.compare(a, b))
      .map(([label, files]) => createGroup(label, 'filename_sequence', files)),
    ...remainingSingles
      .sort((a, b) => numericCollator.compare(a.fileName, b.fileName))
      .map((file) =>
        createGroup(basename(file.fileName, extname(file.fileName)), 'single_file', [file]),
      ),
  ];

  return {
    schemaVersion: 1,
    id: input.id ?? randomUUID(),
    createdAt: input.createdAt ?? new Date().toISOString(),
    sourceDirectory: input.sourceDirectory,
    brandId: input.brandId,
    ignoredFiles: [...input.ignoredFiles].sort(numericCollator.compare),
    groups,
  };
}
