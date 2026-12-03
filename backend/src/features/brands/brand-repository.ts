import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { brandContextSchema } from '@postflow/contracts/generation';
import { brandVersionSchema, type BrandVersion } from '@postflow/contracts/library';
import { readJson, writeJsonAtomic } from '../../infrastructure/files/json-file.ts';
import { readDirectory } from '../../infrastructure/files/directory.ts';
import { withFileLock } from '../../infrastructure/files/file-lock.ts';
import { OperationError } from '../../lib/operation-error.ts';
import { brandDirectory } from './brand-files.ts';

export const contextHash = (context: BrandVersion['context']) =>
  createHash('sha256')
    .update(JSON.stringify(brandContextSchema.parse(context)))
    .digest('hex');

export function brandRepository(stateDir: string) {
  async function get(id: string): Promise<BrandVersion> {
    const directory = resolve(brandDirectory(stateDir, id), 'versions');
    const entries = (await readDirectory(directory)).filter((entry) =>
      entry.name.endsWith('.json'),
    );
    if (!entries.length) throw new OperationError('BRAND_NOT_FOUND', 'Import the brand first.');
    const versions = entries.map((entry) => {
      if (!entry.isFile() || !/^[1-9]\d*\.json$/.test(entry.name))
        throw new OperationError('LOCAL_DATA_INVALID', 'Invalid brand version file.');
      return Number(entry.name.slice(0, -5));
    });
    const version = Math.max(...versions);
    const record = await readJson(resolve(directory, `${version}.json`), brandVersionSchema);
    if (
      !record ||
      record.id !== id ||
      record.version !== version ||
      record.sha256 !== contextHash(record.context)
    )
      throw new OperationError('LOCAL_DATA_INVALID', 'Brand snapshot is inconsistent.');
    return record;
  }
  return {
    get,
    async importContext(id: string, raw: unknown) {
      const context = brandContextSchema.parse(raw);
      return withFileLock(resolve(brandDirectory(stateDir, id), 'brand.lock'), async () => {
        let previous: BrandVersion | undefined;
        try {
          previous = await get(id);
        } catch (error) {
          if (!(error instanceof OperationError && error.code === 'BRAND_NOT_FOUND')) throw error;
        }
        const sha256 = contextHash(context);
        if (previous?.sha256 === sha256) return previous;
        const record = brandVersionSchema.parse({
          schemaVersion: 1,
          id,
          version: (previous?.version ?? 0) + 1,
          context,
          sha256,
          createdAt: new Date().toISOString(),
        });
        await writeJsonAtomic(
          resolve(brandDirectory(stateDir, id), 'versions', `${record.version}.json`),
          record,
        );
        return record;
      });
    },
    async list() {
      const entries = await readDirectory(resolve(stateDir, 'library/brands'));
      const records: BrandVersion[] = [];
      for (const entry of entries.filter((entry) => entry.isDirectory())) {
        const versions = await readDirectory(
          resolve(brandDirectory(stateDir, entry.name), 'versions'),
        );
        if (!versions.some((file) => file.name.endsWith('.json'))) continue;
        records.push(await get(entry.name));
      }
      return records.sort((a, b) => a.id.localeCompare(b.id));
    },
  };
}
