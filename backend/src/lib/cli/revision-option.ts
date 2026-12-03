import { revisionNumberSchema } from '@postflow/contracts/drafts';
import type { Options } from '../../config/cli-types.ts';
import { OperationError } from '../operation-error.ts';

export function revisionOption(options: Options, flag: string): number;
export function revisionOption(options: Options, flag: string, optional: true): number | undefined;
export function revisionOption(
  options: Options,
  flag: string,
  optional = false,
): number | undefined {
  const raw = options[flag];
  if (raw === undefined && optional) return undefined;
  const result = revisionNumberSchema.safeParse(Number(raw));
  if (!raw || !/^[1-9]\d*$/.test(raw) || !result.success)
    throw new OperationError('INVALID_INPUT', `Use a positive safe integer for ${flag}.`);
  return result.data;
}
