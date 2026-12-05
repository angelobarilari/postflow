import type { CliContext, Options } from '../../config/cli-types.ts';
import { editDraft } from './commands/edit-draft.ts';
import { approveDraft } from './commands/approve-draft.ts';
import { exportDraftCommand } from './commands/export-draft.ts';
import { draftHistory } from './commands/draft-history.ts';
import { listDrafts } from './commands/list-drafts.ts';
import { showDraft } from './commands/show-draft.ts';
import { recoverDrafts } from './commands/recover-drafts.ts';

import { validateDraftCommand } from './commands/validate-draft.ts';

export function draftCommands(context: CliContext) {
  return {
    'drafts:validate': (options: Options) => validateDraftCommand(context, options),
    'drafts:edit': (options: Options) => editDraft(context, options),
    'drafts:approve': (options: Options) => approveDraft(context, options),
    'drafts:export': (options: Options) => exportDraftCommand(context, options),
    'drafts:history': (options: Options) => draftHistory(context, options),
    'drafts:list': (options: Options) => listDrafts(context, options),
    'drafts:show': (options: Options) => showDraft(context, options),
    'drafts:recover': (options: Options) => recoverDrafts(context, options),
  };
}
