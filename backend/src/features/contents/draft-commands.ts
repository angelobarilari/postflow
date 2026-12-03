import { draftRepository } from './draft-repository.ts';
import { generationCheckpoint } from './generation-checkpoint.ts';
import { required, type CliContext, type Options } from '../../config/cli-arguments.ts';

export function draftCommands(context: CliContext) {
  const repository = draftRepository(context.stateDir);
  return {
    'drafts:list': (options: Options) => repository.list(required(options, '--brand')),
    'drafts:show': (options: Options) =>
      repository.get(required(options, '--brand'), required(options, '--id')),
    'drafts:recover': (options: Options) =>
      generationCheckpoint(context.stateDir).recover(
        required(options, '--brand'),
        required(options, '--generation'),
      ),
  };
}
