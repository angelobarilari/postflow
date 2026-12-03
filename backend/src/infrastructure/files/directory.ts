import { readdir } from 'node:fs/promises';
import { hasFileCode } from './json-file.ts';

export async function readDirectory(path: string) {
  try {
    return await readdir(path, { withFileTypes: true });
  } catch (error) {
    if (hasFileCode(error, 'ENOENT')) return [];
    throw error;
  }
}
