import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { brandRepository } from '../brand-repository.ts';

export function showBrand(context: CliContext, options: Options) {
  return brandRepository(context.stateDir).get(required(options, '--brand'));
}
