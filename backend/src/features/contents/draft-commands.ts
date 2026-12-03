import type { CliContext, Options } from '../../config/cli-types.ts';
import { listDrafts } from './commands/list-drafts.ts';
import { showDraft } from './commands/show-draft.ts';
import { recoverDrafts } from './commands/recover-drafts.ts';

export function draftCommands(context: CliContext) {
  return {
    'drafts:list': (options: Options) => listDrafts(context, options),
    'drafts:show': (options: Options) => showDraft(context, options),
    'drafts:recover': (options: Options) => recoverDrafts(context, options),
  };
}
