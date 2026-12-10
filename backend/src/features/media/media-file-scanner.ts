import { createReadStream } from 'node:fs';
import { lstat, realpath, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { extname, join } from 'node:path';
import { hasFileCode } from '../../infrastructure/files/json-file.ts';
import { OperationError } from '../../lib/operation-error.ts';
import type { MediaKind } from './schemas/media-import.ts';
import type { ScannedMediaFile } from './media-planning.ts';

const mediaExtensions: Record<string, MediaKind> = {
  '.jpg': 'image',
  '.jpeg': 'image',
  '.png': 'image',
  '.webp': 'image',
  '.gif': 'image',
  '.mp4': 'video',
  '.mov': 'video',
};

async function hashFile(path: string) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

export async function scanMediaDirectory(sourceDirectory: string) {
  let root: string;
  try {
    root = await realpath(sourceDirectory);
  } catch (error) {
    if (hasFileCode(error, 'ENOENT'))
      throw new OperationError('INVALID_INPUT', 'Media source directory does not exist.');
    throw error;
  }
  if (!(await stat(root)).isDirectory())
    throw new OperationError('INVALID_INPUT', 'Media source must be a directory.');

  const scannedFiles: ScannedMediaFile[] = [];
  const ignoredFiles: string[] = [];
  const entries = await readdir(root, { withFileTypes: true });

  for (const entry of entries.sort((a, b) =>
    a.name.localeCompare(b.name, 'en', { numeric: true }),
  )) {
    if (entry.name.startsWith('.')) continue;
    if (entry.isFile()) {
      const mediaKind = mediaExtensions[extname(entry.name).toLowerCase()];
      if (!mediaKind) {
        ignoredFiles.push(entry.name);
        continue;
      }
      const path = join(root, entry.name);
      const info = await lstat(path);
      if (!info.isFile() || info.isSymbolicLink()) {
        ignoredFiles.push(entry.name);
        continue;
      }
      scannedFiles.push({
        fileName: entry.name,
        relativePath: entry.name,
        sizeBytes: info.size,
        sha256: await hashFile(path),
        mediaKind,
        directoryName: null,
      });
      continue;
    }
    if (!entry.isDirectory()) {
      ignoredFiles.push(entry.name);
      continue;
    }

    const relativeDirectory = entry.name;
    const directoryPath = join(root, entry.name);
    const children = await readdir(directoryPath, { withFileTypes: true });
    for (const child of children.sort((a, b) =>
      a.name.localeCompare(b.name, 'en', { numeric: true }),
    )) {
      const relativePath = `${relativeDirectory}/${child.name}`;
      if (!child.isFile()) {
        ignoredFiles.push(relativePath);
        continue;
      }
      const mediaKind = mediaExtensions[extname(child.name).toLowerCase()];
      if (!mediaKind) {
        ignoredFiles.push(relativePath);
        continue;
      }
      const path = join(directoryPath, child.name);
      const info = await lstat(path);
      if (!info.isFile() || info.isSymbolicLink()) {
        ignoredFiles.push(relativePath);
        continue;
      }
      scannedFiles.push({
        fileName: child.name,
        relativePath,
        sizeBytes: info.size,
        sha256: await hashFile(path),
        mediaKind,
        directoryName: relativeDirectory,
      });
    }
  }

  return { sourceDirectory: root, scannedFiles, ignoredFiles };
}
