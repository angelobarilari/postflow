import { resolve } from 'node:path';
import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { revisionOption } from '../../../lib/cli/revision-option.ts';
import { exportDraft } from '../draft-export.ts';

export function exportDraftCommand(context: CliContext, options: Options) {
  return exportDraft(
    context.stateDir,
    required(options, '--brand'),
    required(options, '--id'),
    revisionOption(options, '--revision'),
    options['--output'] ? resolve(context.projectRoot, options['--output']) : undefined,
  );
}
