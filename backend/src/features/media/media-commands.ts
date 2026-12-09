import type { CliContext, Options } from '../../config/cli-types.ts';
import { scanMediaCommand } from './commands/scan-media.ts';
import { markMediaPublishedCommand } from './commands/mark-media-published.ts';
import { uploadMediaCommand } from './commands/upload-media.ts';

export function mediaCommands(context: CliContext) {
  return {
    'media:scan': (options: Options) => scanMediaCommand(context, options),
    'media:mark-published': (options: Options) => markMediaPublishedCommand(context, options),
    'media:upload': (options: Options) => uploadMediaCommand(context, options),
  };
}
