import { OperationError } from '../lib/operation-error.ts';
import { commands, type Command } from './cli-command-catalog.ts';
import type { Options } from './cli-types.ts';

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
