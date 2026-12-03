import type { CliContext, Options } from '../../config/cli-types.ts';
import { importBrand } from './commands/import-brand.ts';
import { listBrands } from './commands/list-brands.ts';
import { showBrand } from './commands/show-brand.ts';

export function brandCommands(context: CliContext) {
  return {
    'brands:import': (options: Options) => importBrand(context, options),
    'brands:list': () => listBrands(context),
    'brands:show': (options: Options) => showBrand(context, options),
  };
}
