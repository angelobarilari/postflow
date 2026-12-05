import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { postRepository } from '../post-repository.ts';

export async function createPost(context: CliContext, options: Options) {
  const input: unknown = JSON.parse(
    await readFile(resolve(context.projectRoot, required(options, '--file')), 'utf8'),
  );
  return postRepository(context.stateDir).create(required(options, '--brand'), input);
}
