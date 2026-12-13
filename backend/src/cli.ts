import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { parseArguments } from './config/cli-arguments.ts';
import type { Command } from './config/cli-command-catalog.ts';
import type { Options } from './config/cli-types.ts';
import { brandCommands } from './features/brands/brand-commands.ts';
import { postCommands } from './features/posts/post-commands.ts';
import { draftCommands } from './features/contents/draft-commands.ts';
import { generateCommand } from './features/contents/commands/generate-drafts.ts';
import { mediaCommands } from './features/media/media-commands.ts';
import { threadsCommands } from './features/media/threads-commands.ts';
import { OperationError } from './lib/operation-error.ts';

async function main() {
  const projectRoot = fileURLToPath(new URL('../../', import.meta.url));
  const context = { projectRoot, stateDir: resolve(projectRoot, '.postflow') };
  const { command, options } = parseArguments(process.argv.slice(2));
  const handlers: Record<Command, (options: Options) => unknown> = {
    help: () => ({
      commands: {
        'posts:plan':
          '--brand <slug> --file <editorial.json> [--language en|pt-BR] [--tone <preset>]',
        'posts:generate':
          '--brand <slug> --file <editorial.json> [--language en|pt-BR] [--tone <preset>]',
        'posts:recover': '--brand <slug> --id <saved request UUID>; no provider call',
        'posts:validate': '--brand <slug> --id <post UUID> [--revision <number>]',
        'posts:create': '--brand <slug> --file <post-copy.json>',
        'posts:edit':
          '--brand <slug> --id <UUID> --expected-revision <number> --file <post-copy.json>',
        'posts:show': '--brand <slug> --id <UUID> [--revision <number>]',
        'posts:list': '--brand <slug>',
        'posts:history': '--brand <slug> --id <UUID>',
        'posts:render': '--brand <slug> --id <UUID> --revision <number>',
        'posts:approve': '--brand <slug> --id <UUID> --revision <number>',
        'posts:export': '--brand <slug> --id <UUID> --revision <number> [--output <directory>]',
        'brands:import': '--brand <slug> --file <context.json relative to repository>',
        'brands:list': '',
        'brands:show': '--brand <slug>',
        generate:
          '--brand <slug> --topic <text> [--tone playful|serious|gentle|educational|bold] [--language en|pt-BR]',
        'drafts:list': '--brand <slug>',
        'drafts:validate': '--brand <slug> --id <UUID> [--revision <number>]',
        'drafts:show': '--brand <slug> --id <draft UUID> [--revision <number>]',
        'drafts:history': '--brand <slug> --id <draft UUID>',
        'drafts:edit':
          '--brand <slug> --id <draft UUID> --expected-revision <number> --file <post.json>',
        'drafts:approve': '--brand <slug> --id <draft UUID> --revision <number>',
        'drafts:export':
          '--brand <slug> --id <draft UUID> --revision <number> [--output <directory>]',
        'drafts:recover':
          '--brand <slug> --generation <generation UUID>; saved responses only, no IA call',
        'media:scan': '[--source <directory, default Downloads>] [--brand <optional slug>]',
        'media:mark-published':
          '--plan <scan UUID> --group <group ID> --destination instagram|threads|linkedin [--post-id <ID>] [--post-url <URL>]',
        'media:upload': '--plan <scan UUID> --group <group ID>; uploads that reviewed group only',
        'threads:publish':
          '--plan <scan UUID> --group <group ID> --text <caption> --authorized yes [--retry yes|no] [--ai-generated yes|no]',
        'threads:reconcile': '--plan <scan UUID> --group <group ID> --post-id <Threads post ID>',
      },
    }),
    ...brandCommands(context),
    ...draftCommands(context),
    ...postCommands(context),
    ...mediaCommands(context),
    ...threadsCommands(context),
    generate: (options) => generateCommand(context, options),
  };
  console.log(JSON.stringify(await handlers[command](options), null, 2));
}

main().catch((error: unknown) => {
  if (error instanceof OperationError) console.error(`${error.code}: ${error.message}`);
  else
    console.error(
      'OPERATION_FAILED: check input and local files. No automatic retry or paid fallback.',
    );
  process.exitCode = 1;
});
