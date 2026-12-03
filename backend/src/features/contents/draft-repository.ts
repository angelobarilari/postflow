import { resolve } from 'node:path';
import { z } from 'zod';
import { generationRecordSchema, type GenerationRecord } from '@postflow/contracts/library';
import { readJson, writeJsonAtomic } from '../../infrastructure/files/json-file.ts';
import { readDirectory } from '../../infrastructure/files/directory.ts';
import { brandDirectory } from '../brands/brand-files.ts';
import { brandRepository, contextHash } from '../brands/brand-repository.ts';
import { OperationError } from '../../lib/operation-error.ts';

export function draftRepository(stateDir: string) {
  const directory = (brandId: string) => resolve(brandDirectory(stateDir, brandId), 'generations');
  function validate(record: GenerationRecord, brandId: string, id: string) {
    if (
      record.id !== id ||
      record.brand.id !== brandId ||
      record.brand.sha256 !== contextHash(record.brand.context) ||
      contextHash(record.input.brand) !== record.brand.sha256 ||
      record.metadata.language !== record.input.language ||
      record.metadata.tone !== record.input.tone ||
      new Set(record.drafts.map((draft) => draft.id)).size !== 3
    )
      throw new OperationError('LOCAL_DATA_INVALID', 'Draft provenance is inconsistent.');
    return record;
  }
  async function getGeneration(brandId: string, id: string) {
    z.uuid().parse(id);
    const record = await readJson(
      resolve(directory(brandId), `${id}.json`),
      generationRecordSchema,
    );
    return record ? validate(record, brandId, id) : undefined;
  }
  async function listGenerations(brandId: string) {
    await brandRepository(stateDir).get(brandId);
    const entries = (await readDirectory(directory(brandId))).filter((entry) =>
      entry.name.endsWith('.json'),
    );
    const records = await Promise.all(
      entries.map(async (entry) => {
        const id = entry.name.slice(0, -5);
        if (!entry.isFile() || !z.uuid().safeParse(id).success)
          throw new OperationError('LOCAL_DATA_INVALID', 'Unexpected history file.');
        const record = await getGeneration(brandId, id);
        if (!record) throw new OperationError('LOCAL_DATA_INVALID', 'History record disappeared.');
        return record;
      }),
    );
    return records.sort(
      (a, b) =>
        b.metadata.createdAt.localeCompare(a.metadata.createdAt) || a.id.localeCompare(b.id),
    );
  }
  return {
    getGeneration,
    async save(raw: GenerationRecord) {
      const record = generationRecordSchema.parse(raw);
      validate(record, record.brand.id, record.id);
      const existing = await getGeneration(record.brand.id, record.id);
      if (existing) {
        if (JSON.stringify(existing) !== JSON.stringify(record))
          throw new OperationError('LOCAL_CONFLICT', 'Generation ID has different content.');
        return existing;
      }
      await writeJsonAtomic(resolve(directory(record.brand.id), `${record.id}.json`), record);
      return record;
    },
    async list(brandId: string) {
      return (await listGenerations(brandId)).flatMap((record) =>
        record.drafts.map((draft) => ({
          id: draft.id,
          generationId: record.id,
          brandId,
          brandVersion: record.brand.version,
          revision: draft.revision,
          status: draft.status,
          language: record.input.language,
          tone: record.input.tone,
          topic: record.input.topic,
          createdAt: record.metadata.createdAt,
          preview: Array.from(draft.body).slice(0, 90).join(''),
        })),
      );
    },
    async get(brandId: string, id: string) {
      z.uuid().parse(id);
      for (const generation of await listGenerations(brandId)) {
        const draft = generation.drafts.find((draft) => draft.id === id);
        if (draft)
          return {
            ...draft,
            generationId: generation.id,
            brand: generation.brand,
            input: generation.input,
            metadata: generation.metadata,
          };
      }
      throw new OperationError('DRAFT_NOT_FOUND', 'Draft not found in this brand.');
    },
  };
}
