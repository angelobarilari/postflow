import { homedir } from 'node:os';
import { resolve } from 'node:path';
import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { scanMediaImport } from '../media-import.ts';

export function scanMediaCommand(context: CliContext, options: Options) {
  const source = options['--source']
    ? resolve(process.cwd(), options['--source'])
    : resolve(homedir(), 'Downloads');
  const brandId = options['--brand'] ? required(options, '--brand') : null;
  return scanMediaImport(context.stateDir, source, brandId);
}
