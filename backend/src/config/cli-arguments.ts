import { OperationError } from '../lib/operation-error.ts';

const commands = {
  help: [],
  'brands:import': ['--brand', '--file'],
  'brands:list': [],
  'brands:show': ['--brand'],
  generate: ['--brand', '--topic', '--tone', '--language'],
  'drafts:list': ['--brand'],
  'drafts:show': ['--brand', '--id'],
  'drafts:recover': ['--brand', '--generation'],
} satisfies Record<string, readonly string[]>;

export type Command = keyof typeof commands;
export type CliContext = { stateDir: string; projectRoot: string };
export type Options = Record<string, string>;

export function parseArguments(args: string[]) {
  const rawCommand = args[0] ?? 'help';
  if (!Object.hasOwn(commands, rawCommand))
    throw new OperationError('INVALID_INPUT', 'Unknown command; use help.');
  const command = rawCommand as Command,
    options: Options = {};
  const allowed: readonly string[] = commands[command];
  for (let i = 1; i < args.length; i += 2) {
    const flag = args[i],
      value = args[i + 1];
    if (
      !flag ||
      !allowed.includes(flag) ||
      !value ||
      value.startsWith('--') ||
      Object.hasOwn(options, flag)
    )
      throw new OperationError('INVALID_INPUT', 'Unknown, duplicate or missing option; use help.');
    options[flag] = value;
  }
  return { command, options };
}

export function required(options: Options, flag: string) {
  const value = options[flag];
  if (!value) throw new OperationError('INVALID_INPUT', `Missing required option ${flag}.`);
  return value;
}
