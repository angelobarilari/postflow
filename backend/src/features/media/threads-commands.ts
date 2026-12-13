import type { CliContext, Options } from '../../config/cli-types.ts';
import { publishThreadsCommand } from './commands/publish-threads.ts';
import { reconcileThreadsCommand } from './commands/reconcile-threads.ts';

export function threadsCommands(context: CliContext) {
  return {
    'threads:publish': (options: Options) => publishThreadsCommand(context, options),
    'threads:reconcile': (options: Options) => reconcileThreadsCommand(context, options),
  };
}
