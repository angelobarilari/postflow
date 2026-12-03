import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { brandRepository } from '../brand-repository.ts';

export async function importBrand(context: CliContext, options: Options) {
  return brandRepository(context.stateDir).importContext(
    required(options, '--brand'),
    JSON.parse(await readFile(resolve(context.projectRoot, required(options, '--file')), 'utf8')),
  );
}
