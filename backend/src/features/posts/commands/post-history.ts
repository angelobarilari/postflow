import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { postRepository } from '../post-repository.ts';
import { readCompletePost } from '../read-post.ts';

export async function postHistory(context: CliContext, options: Options) {
  const brandId = required(options, '--brand'),
    id = required(options, '--id');
  const history = await postRepository(context.stateDir).history(brandId, id);
  return Promise.all(
    history.map(
      async (post) =>
        (await readCompletePost(context.stateDir, brandId, id, post.revision)).content,
    ),
  );
}
