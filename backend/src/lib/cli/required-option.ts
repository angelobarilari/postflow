import { OperationError } from '../operation-error.ts';
import type { Options } from '../../config/cli-types.ts';

export function required(options: Options, flag: string) {
  const value = options[flag];
  if (!value) throw new OperationError('INVALID_INPUT', `Missing required option ${flag}.`);
  return value;
}
