import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { brandRepository } from './brand-repository.ts';
import { required, type CliContext, type Options } from '../../config/cli-arguments.ts';

export function brandCommands(context: CliContext) {
  const repository = brandRepository(context.stateDir);
  return {
    'brands:import': async (options: Options) =>
      repository.importContext(
        required(options, '--brand'),
        JSON.parse(
          await readFile(resolve(context.projectRoot, required(options, '--file')), 'utf8'),
        ),
      ),
    'brands:list': async () =>
      (await repository.list()).map((record) => ({
        id: record.id,
        name: record.context.name,
        version: record.version,
        sha256: record.sha256,
        createdAt: record.createdAt,
      })),
    'brands:show': async (options: Options) => repository.get(required(options, '--brand')),
  };
}
