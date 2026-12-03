import type { CliContext } from '../../../config/cli-types.ts';
import { brandRepository } from '../brand-repository.ts';

export async function listBrands(context: CliContext) {
  return (await brandRepository(context.stateDir).list()).map((record) => ({
    id: record.id,
    name: record.context.name,
    version: record.version,
    sha256: record.sha256,
    createdAt: record.createdAt,
  }));
}
