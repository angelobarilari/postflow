import type { CliContext, Options } from '../../../config/cli-types.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { postRepository } from '../post-repository.ts';
import { readCompletePost } from '../read-post.ts';

export async function listPosts(context: CliContext, options: Options) {
  const brandId = required(options, '--brand');
  const records = await postRepository(context.stateDir).list(brandId);
  return Promise.all(
    records.map(async (post) => {
      const { content } = await readCompletePost(context.stateDir, brandId, post.id, post.revision);
      return {
        id: post.id,
        revision: post.revision,
        status: content.status,
        language: post.copy.language,
        platform: post.platform,
        preview: Array.from(post.copy.caption).slice(0, 90).join(''),
      };
    }),
  );
}
